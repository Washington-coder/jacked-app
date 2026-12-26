"""Treino do dia: plano, séries registradas e cardio."""

from dataclasses import dataclass
from datetime import date, timedelta
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.catalog import EXERCISES
from app.core.security import utcnow
from app.models import CardioLog, PlanDay, Profile, Workout, WorkoutSet
from app.schemas.workouts import (
    CardioDayOut,
    LastSetOut,
    SetIn,
    SetOut,
    StreakOut,
    WorkoutExerciseOut,
    WorkoutOut,
    WorkoutState,
    WorkoutSummaryOut,
)
from app.services import stats
from app.services.profile import load_schedule

DEFAULT_CARDIO_MINUTES = 20


class WorkoutError(Exception):
    """Uma ação que não faz sentido no estado atual do treino."""


@dataclass(frozen=True, slots=True)
class Upcoming:
    day: PlanDay
    date: date


def close_stale_workout(db: Session, user_id: str, today: date) -> None:
    """Treino esquecido aberto em outro dia: guarda o que foi feito ou descarta o vazio."""
    stale = db.scalar(
        select(Workout).where(
            Workout.user_id == user_id, Workout.finished_at.is_(None), Workout.date < today
        )
    )
    if stale is None:
        return
    if stale.sets:
        stale.finished_at = utcnow()
    else:
        db.delete(stale)
    db.commit()


def open_workout(db: Session, user_id: str) -> Workout | None:
    return db.scalar(
        select(Workout).where(Workout.user_id == user_id, Workout.finished_at.is_(None))
    )


def finished_on(db: Session, user_id: str, day: date) -> Workout | None:
    return db.scalar(
        select(Workout)
        .where(Workout.user_id == user_id, Workout.date == day, Workout.finished_at.is_not(None))
        .order_by(Workout.id.desc())
        .limit(1)
    )


def finished_dates(db: Session, user_id: str) -> set[date]:
    return set(
        db.scalars(
            select(Workout.date)
            .where(Workout.user_id == user_id, Workout.finished_at.is_not(None))
            .distinct()
        )
    )


def upcoming(db: Session, user_id: str, start: date) -> Upcoming:
    """O próximo dia do plano, contando a partir de `start`."""
    days = {
        day.weekday: day for day in db.scalars(select(PlanDay).where(PlanDay.user_id == user_id))
    }
    for offset in range(7):
        current = start + timedelta(days=offset)
        if day := days.get(current.weekday()):
            return Upcoming(day, current)
    raise WorkoutError("Você ainda não tem um plano de treino")


def groups_by_day(db: Session, user_id: str, start: date, end: date) -> dict[date, set[str]]:
    rows = db.execute(
        select(Workout.date, WorkoutSet.exercise)
        .join(WorkoutSet)
        .where(
            Workout.user_id == user_id,
            Workout.finished_at.is_not(None),
            Workout.date.between(start, end),
        )
        .distinct()
    )
    result: dict[date, set[str]] = {}
    for day, slug in rows:
        if exercise := EXERCISES.get(slug):
            result.setdefault(day, set()).update(exercise.groups)
    return result


def _last_sets(db: Session, user_id: str, slugs: list[str], before: date) -> dict[str, LastSetOut]:
    """A série mais pesada da última vez que cada exercício foi feito."""
    latest = (
        select(WorkoutSet.exercise, func.max(Workout.date).label("day"))
        .join(Workout)
        .where(
            Workout.user_id == user_id,
            Workout.finished_at.is_not(None),
            Workout.date < before,
            WorkoutSet.exercise.in_(slugs),
        )
        .group_by(WorkoutSet.exercise)
        .subquery()
    )
    rows = db.execute(
        select(WorkoutSet.exercise, Workout.date, WorkoutSet.weight, WorkoutSet.reps)
        .join(Workout)
        .join(
            latest,
            (latest.c.exercise == WorkoutSet.exercise) & (latest.c.day == Workout.date),
        )
        .where(Workout.user_id == user_id, Workout.finished_at.is_not(None))
        .order_by(WorkoutSet.weight, WorkoutSet.reps)
    )
    return {
        slug: LastSetOut(date=day, weight=weight, reps=reps) for slug, day, weight, reps in rows
    }


def _starting_weight(slug: str, sex: str) -> float:
    exercise = EXERCISES[slug]
    if sex != "feminino" or exercise.start_kg == 0:
        return exercise.start_kg
    reduced = round(exercise.start_kg * 0.6 / 2.5) * 2.5
    return max(reduced, 20 if exercise.is_bar else 2.5)


def _cardio_of(db: Session, profile: Profile, day: date) -> CardioDayOut | None:
    log = db.scalar(
        select(CardioLog).where(CardioLog.user_id == profile.user_id, CardioLog.date == day)
    )
    if log:
        return CardioDayOut(slug=log.cardio, minutes=log.minutes, done=True)
    if not profile.cardios:
        return None
    # Reveza entre os cardios escolhidos, um por dia.
    slug = profile.cardios[day.toordinal() % len(profile.cardios)]
    return CardioDayOut(slug=slug, minutes=DEFAULT_CARDIO_MINUTES, done=False)


def _view(
    db: Session,
    profile: Profile,
    today: date,
    *,
    day: date,
    title: str,
    groups: list[str],
    exercises: list[dict[str, Any]],
    workout: Workout | None,
) -> WorkoutOut:
    state: WorkoutState = "planned"
    done: dict[str, list[SetOut]] = {}
    if workout:
        state = "done" if workout.finished_at else "in_progress"
        for row in workout.sets:
            done.setdefault(row.exercise, []).append(
                SetOut(position=row.position, weight=row.weight, reps=row.reps)
            )
    last = _last_sets(db, profile.user_id, [item["slug"] for item in exercises], today)
    exercise_rows = []
    for item in exercises:
        slug = item["slug"]
        previous = last.get(slug)
        exercise_rows.append(
            WorkoutExerciseOut(
                slug=slug,
                sets=item["sets"],
                reps=item["reps"],
                weight=previous.weight if previous else _starting_weight(slug, profile.sex),
                last=previous,
                done=done.get(slug, []),
            )
        )
    return WorkoutOut(
        id=workout.id if workout else None,
        state=state,
        date=day,
        title=title,
        groups=groups,
        exercises=exercise_rows,
        done_exercises=sum(len(row.done) >= row.sets for row in exercise_rows),
        done_sets=sum(len(row.done) for row in exercise_rows),
        total_sets=sum(row.sets for row in exercise_rows),
        cardio=_cardio_of(db, profile, today),
    )


def workout_view(db: Session, profile: Profile, workout: Workout, today: date) -> WorkoutOut:
    return _view(
        db,
        profile,
        today,
        day=workout.date,
        title=workout.title,
        groups=workout.groups,
        exercises=workout.exercises,
        workout=workout,
    )


def today_view(db: Session, profile: Profile, today: date) -> WorkoutOut:
    close_stale_workout(db, profile.user_id, today)
    workout = open_workout(db, profile.user_id) or finished_on(db, profile.user_id, today)
    if workout:
        return workout_view(db, profile, workout, today)
    planned = upcoming(db, profile.user_id, today)
    return _view(
        db,
        profile,
        today,
        day=planned.date,
        title=planned.day.title,
        groups=planned.day.groups,
        exercises=planned.day.exercises,
        workout=None,
    )


def start(db: Session, profile: Profile, today: date) -> WorkoutOut:
    """Abre o treino do dia. Chamar de novo devolve o mesmo treino."""
    user_id = profile.user_id
    close_stale_workout(db, user_id, today)
    workout = open_workout(db, user_id)
    if workout is None:
        if finished_on(db, user_id, today):
            raise WorkoutError("Você já treinou hoje")
        plan = upcoming(db, user_id, today).day
        workout = Workout(
            user_id=user_id,
            date=today,
            title=plan.title,
            groups=plan.groups,
            exercises=plan.exercises,
        )
        db.add(workout)
        try:
            db.commit()
        except IntegrityError:
            # Outro toque no botão chegou antes.
            db.rollback()
            workout = open_workout(db, user_id)
            if workout is None:
                raise
    return workout_view(db, profile, workout, today)


def get_workout(db: Session, user_id: str, workout_id: int) -> Workout | None:
    return db.scalar(
        select(Workout)
        .options(selectinload(Workout.sets))
        .where(Workout.id == workout_id, Workout.user_id == user_id)
    )


def _require_open(workout: Workout) -> None:
    if workout.finished_at:
        raise WorkoutError("Este treino já foi concluído")


def save_set(db: Session, workout: Workout, data: SetIn) -> None:
    """Grava a série daquela posição. Repetir o envio não cria uma série a mais."""
    _require_open(workout)
    planned = next((item for item in workout.exercises if item["slug"] == data.exercise), None)
    if planned is None:
        raise WorkoutError("Este exercício não faz parte do treino")
    mine = [item for item in workout.sets if item.exercise == data.exercise]
    if data.position >= planned["sets"] or data.position > len(mine):
        raise WorkoutError("Registre as séries em ordem")
    current = next((item for item in mine if item.position == data.position), None)
    if current is None:
        current = WorkoutSet(exercise=data.exercise, position=data.position)
        workout.sets.append(current)
    current.weight = data.weight
    current.reps = data.reps
    db.commit()


def remove_last_set(db: Session, workout: Workout, exercise: str) -> None:
    _require_open(workout)
    mine = [item for item in workout.sets if item.exercise == exercise]
    if mine:
        workout.sets.remove(max(mine, key=lambda item: item.position))
        db.commit()


def finish(db: Session, workout: Workout) -> None:
    if workout.finished_at:
        return
    if not workout.sets:
        raise WorkoutError("Registre pelo menos uma série antes de finalizar")
    workout.finished_at = utcnow()
    db.commit()


def streak_of(db: Session, user_id: str, today: date) -> StreakOut:
    result = stats.streak(load_schedule(db, user_id), finished_dates(db, user_id), today)
    return StreakOut(current=result.current, record=result.record)


def summary(db: Session, workout: Workout, today: date) -> WorkoutSummaryOut:
    monday = stats.monday_of(workout.date)
    week = groups_by_day(db, workout.user_id, monday, monday + timedelta(days=6))
    return WorkoutSummaryOut(
        id=workout.id,
        date=workout.date,
        title=workout.title,
        set_count=len(workout.sets),
        volume_kg=round(sum(item.weight * item.reps for item in workout.sets), 1),
        streak=streak_of(db, workout.user_id, today),
        week_groups=sorted(set().union(*week.values())),
    )


def log_cardio(db: Session, user_id: str, today: date, cardio: str, minutes: int) -> CardioDayOut:
    log = db.scalar(select(CardioLog).where(CardioLog.user_id == user_id, CardioLog.date == today))
    if log is None:
        log = CardioLog(user_id=user_id, date=today)
        db.add(log)
    log.cardio = cardio
    log.minutes = minutes
    db.commit()
    return CardioDayOut(slug=log.cardio, minutes=log.minutes, done=True)


def remove_cardio(db: Session, user_id: str, today: date) -> None:
    log = db.scalar(select(CardioLog).where(CardioLog.user_id == user_id, CardioLog.date == today))
    if log:
        db.delete(log)
        db.commit()
