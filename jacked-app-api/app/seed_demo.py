"""Cria uma conta de demonstração com cerca de dois anos de histórico.

Uso: uv run python -m app.seed_demo
"""

import random
import sys
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.catalog import EXERCISES
from app.core.config import get_settings
from app.core.db import SessionLocal
from app.core.security import hash_password
from app.models import (
    BodyWeight,
    CardioLog,
    Meal,
    PlanDay,
    Profile,
    TrainingSchedule,
    User,
    Workout,
    WorkoutSet,
)
from app.schemas.profile import OnboardingIn
from app.services.calories import TableEstimator, kcal_of
from app.services.profile import save_onboarding

EMAIL = "demo@example.com"
PASSWORD = "demo12345"  # noqa: S105
WEEKS = 104

MENU = [
    ("cafe", time(7, 10), [("Pão francês com ovos e café", 260), ("Aveia com leite e banana", 380)]),
    ("almoco", time(12, 30), [("Arroz, feijão, frango grelhado e salada", 620), ("Arroz, feijão, bife e salada", 620)]),
    ("lanche", time(16, 0), [("Iogurte natural com granola", 250), ("Tapioca com queijo", 160)]),
    ("jantar", time(20, 0), [("Macarrão com carne moída", 500), ("Arroz, feijão, frango grelhado e tomate", 520)]),
]  # fmt: skip


def _create_user(db: Session, today: date) -> Profile:
    old = db.scalar(select(User).where(User.email == EMAIL))
    if old:
        db.delete(old)
        db.commit()
    user = User(email=EMAIL, password_hash=hash_password(PASSWORD))
    db.add(user)
    db.commit()
    save_onboarding(
        db,
        user,
        OnboardingIn(
            goal="ganhar-massa",
            name="Atleta",
            age=28,
            sex="masculino",
            training_days=[0, 1, 3, 4],
            favorite_exercises=["supino-reto", "puxada-na-frente", "agachamento-livre", "stiff"],
            cardios=["corrida-na-esteira", "bicicleta"],
        ),
        today,
    )
    db.refresh(user)
    if user.profile is None:
        raise RuntimeError("O onboarding não criou o perfil")
    return user.profile


def _seed_training(
    db: Session, profile: Profile, start: date, today: date, zone: ZoneInfo, rng: random.Random
) -> None:
    plan = {
        day.weekday: day
        for day in db.scalars(select(PlanDay).where(PlanDay.user_id == profile.user_id))
    }
    total = (today - start).days
    for offset in range(total):
        day = start + timedelta(days=offset)
        planned = plan.get(day.weekday())
        # No último mês quase não há faltas, para a sequência aparecer bem.
        if planned is None or (rng.random() < 0.08 and offset < total - 24):
            continue
        began = datetime.combine(day, time(18, 30), zone)
        workout = Workout(
            user_id=profile.user_id,
            date=day,
            title=planned.title,
            groups=planned.groups,
            exercises=planned.exercises,
            started_at=began,
            finished_at=began + timedelta(minutes=65),
        )
        for item in planned.exercises:
            exercise = EXERCISES[item["slug"]]
            growth = 1 + 0.55 * (offset / total) + rng.uniform(-0.03, 0.03)
            step = 2.5 if exercise.start_kg >= 15 else 1
            weight = round(exercise.start_kg * growth / step) * step
            extra_reps = round(8 * offset / total) if exercise.start_kg == 0 else 0
            for position in range(item["sets"]):
                workout.sets.append(
                    WorkoutSet(
                        exercise=exercise.slug,
                        position=position,
                        weight=weight,
                        reps=max(4, item["reps"] + extra_reps - rng.choice((0, 0, 1))),
                    )
                )
        db.add(workout)


def _seed_body_and_cardio(
    db: Session, profile: Profile, start: date, today: date, rng: random.Random
) -> None:
    total = (today - start).days
    for offset in range(0, total, 7):
        kg = 74 + 8 * offset / total + rng.uniform(-0.5, 0.5)
        db.add(
            BodyWeight(
                user_id=profile.user_id, date=start + timedelta(days=offset), kg=round(kg, 1)
            )
        )
    for offset in range(total):
        day = start + timedelta(days=offset)
        if day.weekday() in (2, 5) and rng.random() < 0.8:
            db.add(
                CardioLog(
                    user_id=profile.user_id,
                    date=day,
                    cardio=rng.choice(profile.cardios),
                    minutes=rng.choice((20, 25, 30)),
                )
            )


def _seed_meals(
    db: Session, profile: Profile, today: date, zone: ZoneInfo, rng: random.Random
) -> None:
    estimator = TableEstimator()
    now = datetime.now(zone)
    for offset in range(35, -1, -1):
        day = today - timedelta(days=offset)
        menu = [(meal_type, hour, *rng.choice(options)) for meal_type, hour, options in MENU]
        usual = sum(
            kcal_of(item.grams, item.kcal_per_100g)
            for _, _, description, grams in menu
            for item in estimator.from_description(description, grams).items
        )
        scale = rng.choice((0.8, 0.96, 1.0, 1.0, 1.05)) * profile.kcal_goal / usual
        for meal_type, hour, description, grams in menu:
            created = datetime.combine(day, hour, zone)
            if created > now:
                continue
            items = estimator.from_description(description, round(grams * scale / 10) * 10).items
            db.add(
                Meal(
                    user_id=profile.user_id,
                    date=day,
                    created_at=created,
                    meal_type=meal_type,
                    description=description,
                    grams=sum(item.grams for item in items),
                    kcal=sum(kcal_of(item.grams, item.kcal_per_100g) for item in items),
                    items=[
                        {"name": i.name, "grams": i.grams, "kcal_per_100g": i.kcal_per_100g}
                        for i in items
                    ],
                )
            )


def seed(db: Session, today: date, zone: ZoneInfo) -> None:
    rng = random.Random(7)
    start = today - timedelta(weeks=WEEKS)
    profile = _create_user(db, today)
    profile.started_on = start
    schedule = db.scalars(
        select(TrainingSchedule).where(TrainingSchedule.user_id == profile.user_id)
    ).one()
    schedule.effective_from = start
    _seed_training(db, profile, start, today, zone, rng)
    _seed_body_and_cardio(db, profile, start, today, rng)
    _seed_meals(db, profile, today, zone, rng)
    db.commit()


def main() -> None:
    settings = get_settings()
    if settings.is_production:
        sys.exit("A conta de demonstração não pode ser criada em produção")
    zone = ZoneInfo(settings.default_timezone)
    with SessionLocal() as db:
        seed(db, datetime.now(zone).date(), zone)
    print(f"Conta de demonstração pronta: {EMAIL} / {PASSWORD}")


if __name__ == "__main__":
    main()
