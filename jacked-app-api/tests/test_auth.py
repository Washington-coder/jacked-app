from datetime import timedelta

import jwt
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.security import create_access_token, decode_access_token, utcnow
from app.models import RefreshToken, User
from app.routers.auth import REFRESH_COOKIE
from tests.conftest import register

CREDENTIALS = {"email": "ana@example.com", "password": "senha-forte"}


def test_register_opens_a_session_without_exposing_the_password(
    client: TestClient, db: Session
) -> None:
    response = client.post("/api/auth/register", json={**CREDENTIALS, "email": "Ana@Example.com"})

    assert response.status_code == 201
    assert response.json()["user"]["email"] == "ana@example.com"
    assert response.json()["user"]["profile"] is None
    cookie = response.headers["set-cookie"].lower()
    assert "httponly" in cookie
    assert "samesite=strict" in cookie
    assert "path=/api/auth" in cookie
    user = db.scalars(select(User)).one()
    assert user.password_hash is not None
    assert user.password_hash.startswith("$argon2")


def test_register_rejects_repeated_email_and_short_password(client: TestClient) -> None:
    register(client)

    repeated = client.post("/api/auth/register", json={**CREDENTIALS, "email": "ANA@example.com"})
    short = client.post("/api/auth/register", json={"email": "b@example.com", "password": "123"})

    assert repeated.status_code == 409
    assert short.status_code == 422


def test_login(client: TestClient) -> None:
    register(client)

    assert client.post("/api/auth/login", json=CREDENTIALS).status_code == 200
    wrong = client.post("/api/auth/login", json={**CREDENTIALS, "password": "errada"})
    unknown = client.post("/api/auth/login", json={**CREDENTIALS, "email": "x@example.com"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_login_is_blocked_after_too_many_failures(client: TestClient) -> None:
    register(client)
    for _ in range(5):
        client.post("/api/auth/login", json={**CREDENTIALS, "password": "errada"})

    assert client.post("/api/auth/login", json=CREDENTIALS).status_code == 429


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/api/me"),
        ("PUT", "/api/onboarding"),
        ("PATCH", "/api/profile"),
        ("GET", "/api/catalog"),
        ("GET", "/api/dashboard"),
        ("GET", "/api/workouts/today"),
        ("POST", "/api/workouts/start"),
        ("PUT", "/api/workouts/1/sets"),
        ("DELETE", "/api/workouts/1/sets/supino-reto/last"),
        ("POST", "/api/workouts/1/finish"),
        ("GET", "/api/workouts/1/summary"),
        ("PUT", "/api/cardio/today"),
        ("DELETE", "/api/cardio/today"),
        ("GET", "/api/progress"),
        ("PUT", "/api/body-weight/today"),
        ("GET", "/api/meals/today"),
        ("GET", "/api/meals/history"),
        ("GET", "/api/meals/recent"),
        ("POST", "/api/meals/estimate"),
        ("POST", "/api/meals/estimate/items"),
        ("POST", "/api/meals"),
        ("DELETE", "/api/meals/1"),
    ],
)
def test_private_routes_need_a_token(client: TestClient, method: str, path: str) -> None:
    assert client.request(method, path, json={}).status_code == 401


def test_every_route_is_public_on_purpose_or_covered_above(client: TestClient) -> None:
    public = {
        "/api/health",
        "/api/auth/providers",
        "/api/auth/register",
        "/api/auth/login",
        "/api/auth/refresh",
        "/api/auth/logout",
    }
    paths = client.get("/api/openapi.json").json()["paths"]
    open_routes = {
        path
        for path, methods in paths.items()
        for operation in methods.values()
        if "security" not in operation
    }
    assert open_routes == public


def test_tokens_that_are_expired_forged_or_of_another_type_are_refused() -> None:
    settings = get_settings()
    secret = settings.jwt_secret.get_secret_value()
    good = create_access_token("abc", settings)
    claims = jwt.decode(good, secret, algorithms=["HS256"])

    def sign(key: str = secret, **changes: object) -> str:
        return jwt.encode({**claims, **changes}, key, algorithm="HS256")

    assert decode_access_token(good, settings) == "abc"
    assert decode_access_token(sign(exp=utcnow() - timedelta(minutes=1)), settings) is None
    assert decode_access_token(sign("outra-chave-com-mais-de-32-caracteres"), settings) is None
    assert decode_access_token(sign(type="refresh"), settings) is None
    assert decode_access_token(jwt.encode(claims, None, algorithm="none"), settings) is None


def test_refresh_rotates_the_token(client: TestClient) -> None:
    register(client)
    first = client.cookies[REFRESH_COOKIE]

    response = client.post("/api/auth/refresh")

    assert response.status_code == 200
    assert response.json()["user"]["email"] == CREDENTIALS["email"]
    assert client.cookies[REFRESH_COOKIE] != first


def test_reusing_an_old_refresh_token_ends_the_whole_session(
    client: TestClient, db: Session
) -> None:
    register(client)
    stolen = client.cookies[REFRESH_COOKIE]
    client.post("/api/auth/refresh")
    current = client.cookies[REFRESH_COOKIE]
    db.execute(
        update(RefreshToken)
        .where(RefreshToken.rotated_at.is_not(None))
        .values(rotated_at=utcnow() - timedelta(minutes=5))
    )
    db.commit()

    def refresh_with(token: str) -> int:
        client.cookies.clear()
        return client.post(
            "/api/auth/refresh", headers={"Cookie": f"{REFRESH_COOKIE}={token}"}
        ).status_code

    assert refresh_with(stolen) == 401
    assert refresh_with(current) == 401


def test_two_tabs_can_refresh_at_the_same_time(client: TestClient) -> None:
    register(client)
    token = client.cookies[REFRESH_COOKIE]
    client.post("/api/auth/refresh")
    client.cookies.clear()

    second = client.post("/api/auth/refresh", headers={"Cookie": f"{REFRESH_COOKIE}={token}"})

    assert second.status_code == 200


def test_logout_cancels_the_refresh_token(client: TestClient) -> None:
    register(client)
    token = client.cookies[REFRESH_COOKIE]

    assert client.post("/api/auth/logout").status_code == 204
    client.cookies.clear()
    reused = client.post("/api/auth/refresh", headers={"Cookie": f"{REFRESH_COOKIE}={token}"})
    assert reused.status_code == 401


def test_production_needs_its_own_secret() -> None:
    with pytest.raises(ValidationError, match="JWT_SECRET"):
        Settings(environment="production", _env_file=None)


def test_chave_de_ia_vazia_conta_como_desligada(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
    assert Settings().openrouter_api_key is None
