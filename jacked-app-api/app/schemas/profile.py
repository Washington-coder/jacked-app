from datetime import date
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.catalog import CARDIOS, EXERCISES

Goal = Literal["perder-peso", "ganhar-massa", "cuidar-da-saude"]
Sex = Literal["masculino", "feminino", "nao-informado"]
KcalGoal = Annotated[int, Field(ge=1000, le=6000)]


def _known_exercise(slug: str) -> str:
    if slug not in EXERCISES:
        raise ValueError("Exercício desconhecido")
    return slug


def _known_cardio(slug: str) -> str:
    if slug not in CARDIOS:
        raise ValueError("Cardio desconhecido")
    return slug


ExerciseSlug = Annotated[str, AfterValidator(_known_exercise)]
CardioSlug = Annotated[str, AfterValidator(_known_cardio)]
Weekday = Annotated[int, Field(ge=0, le=6, description="0 = segunda, 6 = domingo")]


class OnboardingIn(BaseModel):
    goal: Goal
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
    age: int = Field(ge=12, le=99)
    sex: Sex
    training_days: list[Weekday] = Field(min_length=1, max_length=7)
    favorite_exercises: list[ExerciseSlug] = Field(default=[], max_length=len(EXERCISES))
    cardios: list[CardioSlug] = Field(default=[], max_length=len(CARDIOS))


class ProfileOut(BaseModel):
    goal: Goal
    age: int
    sex: Sex
    training_days: list[int]
    favorite_exercises: list[str]
    cardios: list[str]
    kcal_goal: int
    started_on: date


class ProfilePatch(BaseModel):
    kcal_goal: KcalGoal
