import uuid
from dataclasses import dataclass
from datetime import timedelta

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.security import (
    hash_password,
    hash_token,
    new_refresh_token,
    utcnow,
    verify_password,
)
from app.models import RefreshToken, User

# Duas abas podem renovar o mesmo token quase juntas. Dentro deste prazo isso não é roubo.
REUSE_GRACE = timedelta(seconds=15)


class EmailAlreadyUsed(Exception):
    pass


@dataclass(frozen=True, slots=True)
class Renewal:
    user: User
    refresh_token: str


def normalize_email(email: str) -> str:
    return email.strip().lower()


def register(db: Session, email: str, password: str) -> User:
    user = User(email=normalize_email(email), password_hash=hash_password(password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise EmailAlreadyUsed from error
    return user


def authenticate(db: Session, email: str, password: str) -> User | None:
    user = db.scalar(select(User).where(User.email == normalize_email(email)))
    valid = verify_password(password, user.password_hash if user else None)
    return user if valid else None


def issue_refresh_token(
    db: Session, user: User, settings: Settings, family: str | None = None
) -> str:
    token = new_refresh_token()
    db.add(
        RefreshToken(
            user_id=user.id,
            family=family or str(uuid.uuid4()),
            token_hash=hash_token(token),
            expires_at=utcnow() + timedelta(days=settings.refresh_token_days),
        )
    )
    db.commit()
    return token


def _revoke_family(db: Session, family: str) -> None:
    db.execute(
        update(RefreshToken)
        .where(RefreshToken.family == family, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=utcnow())
    )
    db.commit()


def rotate_refresh_token(db: Session, token: str, settings: Settings) -> Renewal | None:
    """Troca o refresh token por um novo.

    Se um token já trocado aparecer de novo, alguém pode ter copiado o cookie. Nesse caso
    todos os tokens daquele login são cancelados.
    """
    stored = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == hash_token(token)))
    now = utcnow()
    if stored is None or stored.revoked_at or stored.expires_at <= now:
        return None
    if stored.rotated_at and now - stored.rotated_at > REUSE_GRACE:
        _revoke_family(db, stored.family)
        return None
    user = db.get(User, stored.user_id)
    if user is None:
        return None
    stored.rotated_at = stored.rotated_at or now
    return Renewal(user, issue_refresh_token(db, user, settings, stored.family))


def logout(db: Session, token: str) -> None:
    family = db.scalar(
        select(RefreshToken.family).where(RefreshToken.token_hash == hash_token(token))
    )
    if family:
        _revoke_family(db, family)
