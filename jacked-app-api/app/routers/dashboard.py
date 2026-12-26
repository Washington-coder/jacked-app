from fastapi import APIRouter

from app.core.deps import CurrentProfile, CurrentUser, DbSession, Today
from app.schemas.dashboard import DashboardOut
from app.services import dashboard

router = APIRouter(tags=["Início"])


@router.get("/dashboard")
def get_dashboard(
    user: CurrentUser, profile: CurrentProfile, db: DbSession, today: Today
) -> DashboardOut:
    return dashboard.build(db, profile, user.name, today)
