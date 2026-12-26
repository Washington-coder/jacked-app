from functools import lru_cache
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.config import get_settings
from app.core.deps import AppSettings, CurrentProfile, DbSession, Today
from app.models import Meal
from app.schemas.meals import (
    DietHistoryOut,
    DietTodayOut,
    EstimateIn,
    EstimateItemsIn,
    EstimateOut,
    MealIn,
    MealOut,
    RecentMealOut,
)
from app.services import diet
from app.services.calories import Estimator, build_estimator

router = APIRouter(prefix="/meals", tags=["Dieta"])


@lru_cache
def get_estimator() -> Estimator:
    return build_estimator(get_settings())


FoodEstimator = Annotated[Estimator, Depends(get_estimator)]


@router.get("/today")
def today_meals(
    profile: CurrentProfile, db: DbSession, today: Today, settings: AppSettings
) -> DietTodayOut:
    return diet.today_view(db, profile, today, settings.openrouter_api_key is not None)


@router.get("/history")
def meal_history(
    profile: CurrentProfile,
    db: DbSession,
    today: Today,
    days: Annotated[int, Query(ge=1, le=90)] = 7,
) -> DietHistoryOut:
    return diet.history(db, profile, today, days)


@router.get("/recent")
def recent_meals(profile: CurrentProfile, db: DbSession) -> list[RecentMealOut]:
    return diet.recent(db, profile.user_id)


@router.post("/estimate")
def estimate_plate(data: EstimateIn, _: CurrentProfile, estimator: FoodEstimator) -> EstimateOut:
    """Reconhece os alimentos da descrição e divide o peso do prato entre eles."""
    return diet.estimate_out(
        estimator.from_description(data.description, data.grams), data.description
    )


@router.post("/estimate/items")
def estimate_items(
    data: EstimateItemsIn, _: CurrentProfile, estimator: FoodEstimator
) -> EstimateOut:
    names = ", ".join(item.name for item in data.items)[:300]
    return diet.estimate_out(
        estimator.from_items([(item.name, item.grams) for item in data.items]), names
    )


@router.post("", status_code=status.HTTP_201_CREATED)
def add_meal(data: MealIn, profile: CurrentProfile, db: DbSession, today: Today) -> MealOut:
    return diet.save_meal(db, profile.user_id, today, data)


@router.delete("/{meal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_meal(meal_id: int, profile: CurrentProfile, db: DbSession) -> None:
    meal = db.get(Meal, meal_id)
    if meal is None or meal.user_id != profile.user_id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Refeição não encontrada")
    db.delete(meal)
    db.commit()
