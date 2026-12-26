from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

Period = Literal["1m", "3m", "6m", "1y", "2y"]


class PointOut(BaseModel):
    date: date
    value: float


class ExerciseProgressOut(BaseModel):
    slug: str
    unit: Literal["kg", "reps"]
    points: list[PointOut]
    change_percent: float


class GroupProgressOut(BaseModel):
    group: str
    average: list[PointOut]
    """Média do aumento, em %, desde o começo do período."""
    change_percent: float | None
    exercises: list[ExerciseProgressOut]


class BodyProgressOut(BaseModel):
    points: list[PointOut]
    change_kg: float | None
    change_percent: float | None


class ProgressOut(BaseModel):
    period: Period
    start: date
    end: date
    groups: list[GroupProgressOut]
    body: BodyProgressOut


class BodyWeightIn(BaseModel):
    kg: float = Field(ge=20, le=400)


class BodyWeightOut(BaseModel):
    date: date
    kg: float
