from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Meal, Profile
from app.schemas.dashboard import DayStatus
from app.schemas.meals import (
    DietDayOut,
    DietHistoryOut,
    DietTodayOut,
    DietWeekDayOut,
    EstimatedItemOut,
    EstimateOut,
    MealIn,
    MealOut,
    RecentMealOut,
)
from app.services import stats
from app.services.calories import Estimate, kcal_of


def kcal_by_day(db: Session, user_id: str, start: date, end: date) -> dict[date, int]:
    rows = db.execute(
        select(Meal.date, func.sum(Meal.kcal))
        .where(Meal.user_id == user_id, Meal.date.between(start, end))
        .group_by(Meal.date)
    )
    return {day: int(total) for day, total in rows}


def _status(kcal: int, profile: Profile, day: date, today: date) -> DayStatus:
    if day < profile.started_on:
        return "rest"
    if day >= today:
        return "today" if day == today else "future"
    return "done" if stats.diet_on_target(kcal, profile.kcal_goal) else "missed"


def _meal_out(meal: Meal) -> MealOut:
    return MealOut.model_validate(meal, from_attributes=True)


def _days(db: Session, profile: Profile, start: date, today: date) -> list[DietDayOut]:
    meals = db.scalars(
        select(Meal)
        .where(Meal.user_id == profile.user_id, Meal.date.between(start, today))
        .order_by(Meal.created_at, Meal.id)
    ).all()
    result = []
    for day in stats.days_between(start, today):
        mine = [meal for meal in meals if meal.date == day]
        kcal = sum(meal.kcal for meal in mine)
        result.append(
            DietDayOut(
                date=day,
                status=_status(kcal, profile, day, today),
                kcal=kcal,
                meals=[_meal_out(meal) for meal in mine],
            )
        )
    return result


def today_view(db: Session, profile: Profile, today: date, ai_enabled: bool) -> DietTodayOut:
    monday = stats.monday_of(today)
    totals = kcal_by_day(db, profile.user_id, monday, today)
    return DietTodayOut(
        kcal_goal=profile.kcal_goal,
        ai_enabled=ai_enabled,
        today=_days(db, profile, today, today)[0],
        week=[
            DietWeekDayOut(date=day, status=_status(totals.get(day, 0), profile, day, today))
            for day in stats.days_between(monday, monday + timedelta(days=6))
        ],
    )


def history(db: Session, profile: Profile, today: date, days: int) -> DietHistoryOut:
    start = max(profile.started_on, today - timedelta(days=days - 1))
    return DietHistoryOut(
        kcal_goal=profile.kcal_goal, days=_days(db, profile, min(start, today), today)
    )


def recent(db: Session, user_id: str, limit: int = 3) -> list[RecentMealOut]:
    """As últimas comidas, sem repetir a mesma descrição."""
    rows = db.scalars(
        select(Meal)
        .where(Meal.user_id == user_id)
        .order_by(Meal.created_at.desc(), Meal.id.desc())
        .limit(30)
    )
    unique: dict[str, RecentMealOut] = {}
    for meal in rows:
        unique.setdefault(
            meal.description.casefold(),
            RecentMealOut(description=meal.description, grams=max(meal.grams, 1)),
        )
    return list(unique.values())[:limit]


def save_meal(db: Session, user_id: str, today: date, data: MealIn) -> MealOut:
    items = [item for item in data.items if item.grams > 0]
    meal = Meal(
        user_id=user_id,
        date=today,
        meal_type=data.meal_type,
        description=data.description,
        grams=sum(item.grams for item in items),
        kcal=sum(kcal_of(item.grams, item.kcal_per_100g) for item in items),
        items=[item.model_dump() for item in items],
    )
    db.add(meal)
    db.commit()
    return _meal_out(meal)


def estimate_out(estimate: Estimate, description: str) -> EstimateOut:
    items = [
        EstimatedItemOut(
            name=item.name,
            grams=item.grams,
            kcal_per_100g=item.kcal_per_100g,
            kcal=kcal_of(item.grams, item.kcal_per_100g),
            recognized=item.recognized,
        )
        for item in estimate.items
    ]
    return EstimateOut(
        source=estimate.source,
        description=description,
        grams=sum(item.grams for item in items),
        kcal=sum(item.kcal for item in items),
        items=items,
    )
