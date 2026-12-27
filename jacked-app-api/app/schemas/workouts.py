from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.profile import CardioSlug, ExerciseSlug

WorkoutState = Literal["planned", "in_progress", "done"]


class SetOut(BaseModel):
    position: int
    weight: float
    reps: int


class LastSetOut(BaseModel):
    date: date
    weight: float
    reps: int


class WorkoutExerciseOut(BaseModel):
    slug: str
    sets: int
    reps: int
    weight: float
    """Carga sugerida: a da última vez ou, na primeira, uma carga leve."""
    last: LastSetOut | None
    done: list[SetOut]


class CardioDayOut(BaseModel):
    slug: str
    minutes: int
    done: bool


class WorkoutOut(BaseModel):
    id: int | None
    state: WorkoutState
    date: date
    title: str
    groups: list[str]
    exercises: list[WorkoutExerciseOut]
    done_exercises: int
    done_sets: int
    total_sets: int
    cardio: CardioDayOut | None


class SetIn(BaseModel):
    exercise: ExerciseSlug
    position: int = Field(ge=0, le=19)
    weight: float = Field(ge=0, le=500, multiple_of=0.25)
    reps: int = Field(ge=1, le=200)


class CardioIn(BaseModel):
    cardio: CardioSlug
    minutes: int = Field(ge=1, le=600)


class StreakOut(BaseModel):
    current: int
    record: int


class WorkoutSummaryOut(BaseModel):
    id: int
    date: date
    title: str
    exercise_count: int
    set_count: int
    streak: StreakOut
    week_groups: list[str]
