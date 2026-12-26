from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import CurrentProfile, DbSession, Today
from app.models import Workout
from app.schemas.profile import ExerciseSlug
from app.schemas.workouts import CardioDayOut, CardioIn, SetIn, WorkoutOut, WorkoutSummaryOut
from app.services import training

router = APIRouter(tags=["Treino"])


def _own_workout(workout_id: int, profile: CurrentProfile, db: DbSession) -> Workout:
    workout = training.get_workout(db, profile.user_id, workout_id)
    if workout is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Treino não encontrado")
    return workout


OwnWorkout = Annotated[Workout, Depends(_own_workout)]


@router.get("/workouts/today")
def today_workout(profile: CurrentProfile, db: DbSession, today: Today) -> WorkoutOut:
    """O treino de hoje ou, em dia de descanso, o próximo do plano."""
    return training.today_view(db, profile, today)


@router.post("/workouts/start")
def start_workout(profile: CurrentProfile, db: DbSession, today: Today) -> WorkoutOut:
    return training.start(db, profile, today)


@router.put("/workouts/{workout_id}/sets")
def save_set(
    data: SetIn, workout: OwnWorkout, profile: CurrentProfile, db: DbSession, today: Today
) -> WorkoutOut:
    training.save_set(db, workout, data)
    return training.workout_view(db, profile, workout, today)


@router.delete("/workouts/{workout_id}/sets/{exercise}/last")
def undo_set(
    exercise: ExerciseSlug,
    workout: OwnWorkout,
    profile: CurrentProfile,
    db: DbSession,
    today: Today,
) -> WorkoutOut:
    training.remove_last_set(db, workout, exercise)
    return training.workout_view(db, profile, workout, today)


@router.post("/workouts/{workout_id}/finish")
def finish_workout(workout: OwnWorkout, db: DbSession, today: Today) -> WorkoutSummaryOut:
    training.finish(db, workout)
    return training.summary(db, workout, today)


@router.get("/workouts/{workout_id}/summary")
def workout_summary(workout: OwnWorkout, db: DbSession, today: Today) -> WorkoutSummaryOut:
    return training.summary(db, workout, today)


@router.put("/cardio/today")
def log_cardio(
    data: CardioIn, profile: CurrentProfile, db: DbSession, today: Today
) -> CardioDayOut:
    return training.log_cardio(db, profile.user_id, today, data.cardio, data.minutes)


@router.delete("/cardio/today", status_code=status.HTTP_204_NO_CONTENT)
def undo_cardio(profile: CurrentProfile, db: DbSession, today: Today) -> None:
    training.remove_cardio(db, profile.user_id, today)
