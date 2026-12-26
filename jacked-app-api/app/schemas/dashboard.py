from datetime import date
from typing import Literal

from pydantic import BaseModel

from app.schemas.workouts import StreakOut, WorkoutState

DayStatus = Literal["done", "missed", "today", "future", "rest"]
CommitmentKey = Literal["training", "body", "diet", "cardio"]


class WeekDayOut(BaseModel):
    date: date
    status: DayStatus


class NextWorkoutOut(BaseModel):
    title: str
    date: date
    state: WorkoutState
    groups: list[str]
    exercise_count: int


class MuscleOut(BaseModel):
    group: str
    trained_on: date | None
    planned_for: date | None


class CommitmentItemOut(BaseModel):
    key: CommitmentKey
    done: int
    expected: int
    percent: int | None


class CommitmentWeekOut(BaseModel):
    start: date
    percent: int | None


class CommitmentOut(BaseModel):
    percent: int | None
    items: list[CommitmentItemOut]
    weeks: list[CommitmentWeekOut]


class DashboardOut(BaseModel):
    name: str
    today: date
    streak: StreakOut
    week: list[WeekDayOut]
    next_workout: NextWorkoutOut
    today_workout_id: int | None
    """Preenchido quando o treino de hoje já foi concluído."""
    muscles: list[MuscleOut]
    commitment: CommitmentOut
