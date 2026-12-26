import os

os.environ["ENVIRONMENT"] = "test"
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["ENV_FILE"] = ""
os.environ.pop("OPENROUTER_API_KEY", None)

from collections.abc import Callable, Iterator
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.db import Base, SessionLocal, engine
from app.core.deps import get_today
from app.main import app
from app.routers.auth import login_limiter

MONDAY = date(2026, 12, 7)


@dataclass
class Clock:
    """O dia de hoje, controlado pelo teste."""

    today: date = MONDAY

    def advance(self, days: int) -> None:
        self.today += timedelta(days=days)


@pytest.fixture(autouse=True)
def _clean_database() -> Iterator[None]:
    Base.metadata.create_all(engine)
    login_limiter.reset()
    yield
    Base.metadata.drop_all(engine)


@pytest.fixture
def db() -> Iterator[Session]:
    with SessionLocal() as session:
        yield session


@pytest.fixture
def clock() -> Iterator[Clock]:
    value = Clock()
    app.dependency_overrides[get_today] = lambda: value.today
    yield value
    app.dependency_overrides.clear()


@pytest.fixture
def client(clock: Clock) -> TestClient:
    return TestClient(app)


ONBOARDING: dict[str, Any] = {
    "goal": "ganhar-massa",
    "name": "Ana",
    "age": 30,
    "sex": "feminino",
    "training_days": [0, 1, 3, 4],
    "favorite_exercises": ["crucifixo", "stiff"],
    "cardios": ["bicicleta", "remo"],
}


def register(client: TestClient, email: str = "ana@example.com") -> dict[str, Any]:
    response = client.post("/api/auth/register", json={"email": email, "password": "senha-forte"})
    assert response.status_code == 201, response.text
    body: dict[str, Any] = response.json()
    client.headers["Authorization"] = f"Bearer {body['access_token']}"
    return body


@pytest.fixture
def athlete(client: TestClient) -> TestClient:
    """Cliente autenticado que já passou pelo onboarding."""
    register(client)
    response = client.put("/api/onboarding", json=ONBOARDING)
    assert response.status_code == 200, response.text
    return client


@pytest.fixture
def train(athlete: TestClient) -> Callable[..., dict[str, Any]]:
    """Faz o treino do dia inteiro, com a carga sugerida mais `extra` kg."""

    def _train(extra: float = 0) -> dict[str, Any]:
        workout = athlete.post("/api/workouts/start").json()
        for exercise in workout["exercises"]:
            for position in range(exercise["sets"]):
                response = athlete.put(
                    f"/api/workouts/{workout['id']}/sets",
                    json={
                        "exercise": exercise["slug"],
                        "position": position,
                        "weight": exercise["weight"] + extra if exercise["weight"] else 0,
                        "reps": exercise["reps"],
                    },
                )
                assert response.status_code == 200, response.text
        response = athlete.post(f"/api/workouts/{workout['id']}/finish")
        assert response.status_code == 200, response.text
        summary: dict[str, Any] = response.json()
        return summary

    return _train
