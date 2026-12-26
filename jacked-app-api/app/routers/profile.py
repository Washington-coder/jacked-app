from fastapi import APIRouter

from app.core.deps import CurrentProfile, CurrentUser, DbSession, Today
from app.schemas.auth import UserOut
from app.schemas.profile import OnboardingIn, ProfilePatch
from app.services.profile import save_onboarding, user_out

router = APIRouter(tags=["Perfil"])


@router.get("/me")
def me(user: CurrentUser, db: DbSession) -> UserOut:
    return user_out(db, user)


@router.put("/onboarding")
def onboarding(data: OnboardingIn, user: CurrentUser, db: DbSession, today: Today) -> UserOut:
    """Salva as respostas e monta o plano de treino da semana."""
    save_onboarding(db, user, data, today)
    return user_out(db, user)


@router.patch("/profile")
def update_profile(
    data: ProfilePatch, user: CurrentUser, profile: CurrentProfile, db: DbSession
) -> UserOut:
    profile.kcal_goal = data.kcal_goal
    db.commit()
    return user_out(db, user)
