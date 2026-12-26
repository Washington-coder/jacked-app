from datetime import date, datetime
from typing import Annotated
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import Depends, Header, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.db import get_db
from app.core.security import decode_access_token
from app.models import Profile, User

DbSession = Annotated[Session, Depends(get_db)]
AppSettings = Annotated[Settings, Depends(get_settings)]

_bearer = HTTPBearer(auto_error=False)


def get_current_user(
    db: DbSession,
    settings: AppSettings,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> User:
    user_id = decode_access_token(credentials.credentials, settings) if credentials else None
    user = db.get(User, user_id) if user_id else None
    if user is None:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Entre na sua conta para continuar",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def get_profile(user: CurrentUser) -> Profile:
    if user.profile is None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Termine o seu cadastro para continuar")
    return user.profile


CurrentProfile = Annotated[Profile, Depends(get_profile)]


def get_today(settings: AppSettings, x_timezone: Annotated[str | None, Header()] = None) -> date:
    """O dia de hoje no fuso de quem usa o app, e não no do servidor."""
    try:
        zone = ZoneInfo(x_timezone or settings.default_timezone)
    except (ZoneInfoNotFoundError, ValueError, OSError):
        zone = ZoneInfo(settings.default_timezone)
    return datetime.now(zone).date()


Today = Annotated[date, Depends(get_today)]
