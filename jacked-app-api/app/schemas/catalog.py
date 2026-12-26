from pydantic import BaseModel


class GroupOut(BaseModel):
    slug: str
    name: str


class ExerciseOut(BaseModel):
    slug: str
    name: str
    group: str
    groups: list[str]
    tip: str
    is_bar: bool
    has_gif: bool
    increment: float


class CardioOut(BaseModel):
    slug: str
    name: str


class CatalogOut(BaseModel):
    groups: list[GroupOut]
    exercises: list[ExerciseOut]
    cardios: list[CardioOut]
