from collections import defaultdict
from datetime import date, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.catalog import EXERCISES, GROUP_NAMES
from app.models import BodyWeight, Workout, WorkoutSet
from app.schemas.progress import (
    BodyProgressOut,
    ExerciseProgressOut,
    GroupProgressOut,
    Period,
    PointOut,
    ProgressOut,
)
from app.services.stats import Point, average_growth, percent_change

PERIOD_DAYS: dict[Period, int] = {"1m": 30, "3m": 91, "6m": 182, "1y": 365, "2y": 730}


def _points(points: list[Point]) -> list[PointOut]:
    return [PointOut(date=point.day, value=point.value) for point in points]


def _exercise_series(
    db: Session, user_id: str, start: date, end: date
) -> dict[str, ExerciseProgressOut]:
    """A melhor série de cada dia. Exercícios sem carga são medidos em repetições."""
    rows = db.execute(
        select(
            WorkoutSet.exercise,
            Workout.date,
            func.max(WorkoutSet.weight),
            func.max(WorkoutSet.reps),
        )
        .join(Workout)
        .where(
            Workout.user_id == user_id,
            Workout.finished_at.is_not(None),
            Workout.date.between(start, end),
        )
        .group_by(WorkoutSet.exercise, Workout.date)
        .order_by(Workout.date)
    )
    by_exercise: dict[str, list[tuple[date, float, int]]] = defaultdict(list)
    for slug, day, weight, reps in rows:
        if slug in EXERCISES:
            by_exercise[slug].append((day, weight, reps))

    result = {}
    for slug, days in by_exercise.items():
        loaded = [Point(day, weight) for day, weight, _ in days if weight > 0]
        points = loaded or [Point(day, float(reps)) for day, _, reps in days]
        result[slug] = ExerciseProgressOut(
            slug=slug,
            unit="kg" if loaded else "reps",
            points=_points(points),
            change_percent=percent_change(points) or 0,
        )
    return result


def _group(group: str, series: dict[str, ExerciseProgressOut]) -> GroupProgressOut:
    # Primeiro os exercícios do próprio grupo, depois os que também trabalham ele.
    exercises = sorted(
        (item for slug, item in series.items() if group in EXERCISES[slug].groups),
        key=lambda item: (EXERCISES[item.slug].group != group, EXERCISES[item.slug].name),
    )
    average = average_growth(
        [[Point(point.date, point.value) for point in item.points] for item in exercises]
    )
    return GroupProgressOut(
        group=group,
        average=_points(average),
        change_percent=average[-1].value if average else None,
        exercises=exercises,
    )


def build(db: Session, user_id: str, period: Period, today: date) -> ProgressOut:
    start = today - timedelta(days=PERIOD_DAYS[period])
    series = _exercise_series(db, user_id, start, today)
    weights = [
        Point(row.date, row.kg)
        for row in db.scalars(
            select(BodyWeight)
            .where(BodyWeight.user_id == user_id, BodyWeight.date.between(start, today))
            .order_by(BodyWeight.date)
        )
    ]
    return ProgressOut(
        period=period,
        start=start,
        end=today,
        groups=[_group(group, series) for group in GROUP_NAMES],
        body=BodyProgressOut(
            points=_points(weights),
            change_kg=round(weights[-1].value - weights[0].value, 1) if weights else None,
            change_percent=percent_change(weights),
        ),
    )


def save_weight(db: Session, user_id: str, today: date, kg: float) -> BodyWeight:
    row = db.scalar(
        select(BodyWeight).where(BodyWeight.user_id == user_id, BodyWeight.date == today)
    )
    if row is None:
        row = BodyWeight(user_id=user_id, date=today)
        db.add(row)
    row.kg = round(kg, 1)
    db.commit()
    return row
