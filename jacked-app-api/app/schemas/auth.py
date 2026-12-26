from typing import Annotated

from pydantic import BaseModel, EmailStr, Field

from app.schemas.profile import ProfileOut

Password = Annotated[str, Field(min_length=8, max_length=128)]


class RegisterIn(BaseModel):
    email: EmailStr
    password: Password


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    profile: ProfileOut | None
    """Vazio enquanto a pessoa não terminar o onboarding."""


class SessionOut(BaseModel):
    access_token: str
    token_type: str = "bearer"  # noqa: S105
    expires_in: int
    user: UserOut


class ProvidersOut(BaseModel):
    password: bool
    google: bool
