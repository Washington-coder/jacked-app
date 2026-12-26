import hashlib
import secrets
from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash

from app.core.config import Settings

ALGORITHM = "HS256"
ISSUER = "jacked-app-api"

_hasher = PasswordHash.recommended()
# Comparado quando o email não existe, para o tempo de resposta não revelar quem tem conta.
_DUMMY_HASH = _hasher.hash(secrets.token_urlsafe(16))


def utcnow() -> datetime:
    return datetime.now(UTC)


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str | None) -> bool:
    valid = _hasher.verify(password, password_hash or _DUMMY_HASH)
    return valid and password_hash is not None


def create_access_token(user_id: str, settings: Settings) -> str:
    now = utcnow()
    claims = {
        "sub": user_id,
        "iss": ISSUER,
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_token_minutes),
    }
    return jwt.encode(claims, settings.jwt_secret.get_secret_value(), algorithm=ALGORITHM)


def decode_access_token(token: str, settings: Settings) -> str | None:
    """Devolve o id do usuário, ou None se o token for inválido ou estiver vencido."""
    try:
        claims = jwt.decode(
            token,
            settings.jwt_secret.get_secret_value(),
            algorithms=[ALGORITHM],
            issuer=ISSUER,
            options={"require": ["exp", "sub", "iss"]},
        )
    except jwt.InvalidTokenError:
        return None
    return str(claims["sub"]) if claims.get("type") == "access" else None


def new_refresh_token() -> str:
    return secrets.token_urlsafe(48)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
