from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints

from app.schemas.dashboard import DayStatus

MealType = Literal["cafe", "almoco", "lanche", "jantar"]
Grams = Annotated[int, Field(ge=1, le=5000)]
FoodName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=300)]


class EstimateIn(BaseModel):
    """Prato inteiro: a descrição e o peso total."""

    description: Description
    grams: Grams


class FoodWeightIn(BaseModel):
    name: FoodName
    grams: Grams


class EstimateItemsIn(BaseModel):
    """Item por item: cada comida com o seu peso."""

    items: list[FoodWeightIn] = Field(min_length=1, max_length=30)


class EstimatedItemOut(BaseModel):
    name: str
    grams: int
    kcal_per_100g: int
    kcal: int
    recognized: bool


class EstimateOut(BaseModel):
    source: Literal["ia", "tabela"]
    description: str
    grams: int
    kcal: int
    items: list[EstimatedItemOut]


class MealItemIn(BaseModel):
    name: FoodName
    grams: Annotated[int, Field(ge=0, le=5000)]
    kcal_per_100g: Annotated[int, Field(ge=0, le=900)]


class MealIn(BaseModel):
    meal_type: MealType
    description: Description
    items: list[MealItemIn] = Field(min_length=1, max_length=30)


class MealOut(BaseModel):
    id: int
    created_at: datetime
    meal_type: MealType
    description: str
    grams: int
    kcal: int


class DietDayOut(BaseModel):
    date: date
    status: DayStatus
    kcal: int
    meals: list[MealOut]


class DietWeekDayOut(BaseModel):
    date: date
    status: DayStatus


class DietTodayOut(BaseModel):
    kcal_goal: int
    ai_enabled: bool
    """Se as calorias vêm da IA ou só da tabela de alimentos."""
    today: DietDayOut
    week: list[DietWeekDayOut]


class DietHistoryOut(BaseModel):
    kcal_goal: int
    days: list[DietDayOut]


class RecentMealOut(BaseModel):
    description: str
    grams: int
