from typing import Annotated

from fastapi import APIRouter, Cookie, HTTPException, Request, Response, status

from app.core.config import Settings
from app.core.deps import AppSettings, DbSession
from app.core.rate_limit import FailureLimiter
from app.core.security import create_access_token
from app.models import User
from app.schemas.auth import LoginIn, ProvidersOut, RegisterIn, SessionOut
from app.services import auth
from app.services.profile import user_out

router = APIRouter(prefix="/auth", tags=["Conta"])

REFRESH_COOKIE = "jacked_refresh"
COOKIE_PATH = "/api/auth"

login_limiter = FailureLimiter(limit=5, window_seconds=15 * 60)

RefreshCookie = Annotated[str | None, Cookie(alias=REFRESH_COOKIE)]


def _open_session(
    response: Response, db: DbSession, settings: Settings, user: User, refresh_token: str
) -> SessionOut:
    # O refresh token fica fora do alcance do JavaScript e só viaja para /api/auth.
    response.set_cookie(
        REFRESH_COOKIE,
        refresh_token,
        max_age=settings.refresh_token_days * 24 * 60 * 60,
        path=COOKIE_PATH,
        httponly=True,
        secure=settings.is_production,
        samesite="strict",
    )
    return SessionOut(
        access_token=create_access_token(user.id, settings),
        expires_in=settings.access_token_minutes * 60,
        user=user_out(db, user),
    )


@router.get("/providers")
def providers() -> ProvidersOut:
    """Formas de entrar disponíveis. O Google fica desligado até a integração existir."""
    return ProvidersOut(password=True, google=False)


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(
    data: RegisterIn, response: Response, db: DbSession, settings: AppSettings
) -> SessionOut:
    try:
        user = auth.register(db, data.email, data.password)
    except auth.EmailAlreadyUsed:
        raise HTTPException(
            status.HTTP_409_CONFLICT, "Já existe uma conta com este email"
        ) from None
    return _open_session(response, db, settings, user, auth.issue_refresh_token(db, user, settings))


@router.post("/login")
def login(
    data: LoginIn, request: Request, response: Response, db: DbSession, settings: AppSettings
) -> SessionOut:
    host = request.client.host if request.client else "?"
    key = f"{host}|{auth.normalize_email(data.email)}"
    if login_limiter.is_blocked(key):
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Muitas tentativas. Espere 15 minutos e tente de novo",
        )
    user = auth.authenticate(db, data.email, data.password)
    if user is None:
        login_limiter.add_failure(key)
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email ou senha incorretos")
    login_limiter.reset(key)
    return _open_session(response, db, settings, user, auth.issue_refresh_token(db, user, settings))


@router.post("/refresh")
def refresh(
    response: Response, db: DbSession, settings: AppSettings, token: RefreshCookie = None
) -> SessionOut:
    renewal = auth.rotate_refresh_token(db, token, settings) if token else None
    if renewal is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sua sessão terminou. Entre de novo")
    return _open_session(response, db, settings, renewal.user, renewal.refresh_token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response, db: DbSession, token: RefreshCookie = None) -> None:
    if token:
        auth.logout(db, token)
    response.delete_cookie(REFRESH_COOKIE, path=COOKIE_PATH)
