from fastapi import APIRouter

from app.core.deps import CurrentProfile, DbSession, Today
from app.schemas.progress import BodyWeightIn, BodyWeightOut, Period, ProgressOut
from app.services import progress

router = APIRouter(tags=["Evolução"])


@router.get("/progress")
def get_progress(
    profile: CurrentProfile, db: DbSession, today: Today, period: Period = "3m"
) -> ProgressOut:
    return progress.build(db, profile.user_id, period, today)


@router.put("/body-weight/today")
def save_body_weight(
    data: BodyWeightIn, profile: CurrentProfile, db: DbSession, today: Today
) -> BodyWeightOut:
    row = progress.save_weight(db, profile.user_id, today, data.kg)
    return BodyWeightOut(date=row.date, kg=row.kg)
