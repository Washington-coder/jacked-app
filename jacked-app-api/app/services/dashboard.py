from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.catalog import GROUP_NAMES
from app.models import CardioLog, PlanDay, Profile
from app.schemas.dashboard import (
    CommitmentItemOut,
    CommitmentKey,
    CommitmentOut,
    CommitmentWeekOut,
    DashboardOut,
    MuscleOut,
    NextWorkoutOut,
    WeekDayOut,
)
from app.schemas.workouts import StreakOut
from app.services import diet, stats, training
from app.services.profile import load_schedule


def _next_workout(db: Session, user_id: str, today: date, done_today: bool) -> NextWorkoutOut:
    if workout := training.open_workout(db, user_id):
        return NextWorkoutOut(
            title=workout.title,
            date=workout.date,
            state="in_progress",
            groups=workout.groups,
            exercise_count=len(workout.exercises),
        )
    planned = training.upcoming(db, user_id, today + timedelta(days=1) if done_today else today)
    return NextWorkoutOut(
        title=planned.day.title,
        date=planned.date,
        state="planned",
        groups=planned.day.groups,
        exercise_count=len(planned.day.exercises),
    )


def _muscles(
    db: Session, user_id: str, trained: dict[date, set[str]], first_free_day: date
) -> list[MuscleOut]:
    plan = {
        day.weekday: day.groups
        for day in db.scalars(select(PlanDay).where(PlanDay.user_id == user_id))
    }
    upcoming_days = [first_free_day + timedelta(days=offset) for offset in range(7)]
    result = []
    for group in GROUP_NAMES:
        planned = (day for day in upcoming_days if group in plan.get(day.weekday(), []))
        result.append(
            MuscleOut(
                group=group,
                trained_on=max(
                    (day for day, groups in trained.items() if group in groups), default=None
                ),
                planned_for=next(planned, None),
            )
        )
    return result


def build(db: Session, profile: Profile, name: str, today: date) -> DashboardOut:
    user_id = profile.user_id
    training.close_stale_workout(db, user_id, today)

    monday = stats.monday_of(today)
    window_start = monday - timedelta(weeks=stats.COMMITMENT_WEEKS - 1)
    schedule = load_schedule(db, user_id)
    trained = training.finished_dates(db, user_id)
    groups = training.groups_by_day(db, user_id, window_start, today)
    done_today = training.finished_on(db, user_id, today)
    streak = stats.streak(schedule, trained, today)

    activity = stats.WeekActivity(
        trained=trained,
        groups_by_day=groups,
        kcal_by_day=diet.kcal_by_day(db, user_id, window_start, today),
        cardio_days=set(
            db.scalars(
                select(CardioLog.date).where(
                    CardioLog.user_id == user_id, CardioLog.date.between(window_start, today)
                )
            )
        ),
    )

    def commitment(first: date, last: date) -> stats.Commitment:
        return stats.commitment(
            schedule,
            activity,
            kcal_goal=profile.kcal_goal,
            wants_cardio=bool(profile.cardios),
            started_on=profile.started_on,
            today=today,
            first_day=first,
            last_day=last,
        )

    total = commitment(window_start, today)
    items: list[tuple[CommitmentKey, stats.Ratio]] = [
        ("training", total.training),
        ("body", total.body),
        ("diet", total.diet),
        ("cardio", total.cardio),
    ]
    weeks = [window_start + timedelta(weeks=index) for index in range(stats.COMMITMENT_WEEKS)]

    return DashboardOut(
        name=name,
        today=today,
        streak=StreakOut(current=streak.current, record=streak.record),
        week=[
            WeekDayOut(
                date=day,
                status=stats.day_status(schedule, trained, day, today, profile.started_on),
            )
            for day in stats.days_between(monday, monday + timedelta(days=6))
        ],
        next_workout=_next_workout(db, user_id, today, done_today is not None),
        today_workout_id=done_today.id if done_today else None,
        muscles=_muscles(
            db,
            user_id,
            {day: found for day, found in groups.items() if day >= monday},
            today + timedelta(days=1) if done_today else today,
        ),
        commitment=CommitmentOut(
            percent=total.percent,
            items=[
                CommitmentItemOut(
                    key=key, done=ratio.done, expected=ratio.expected, percent=ratio.percent
                )
                for key, ratio in items
                if key != "cardio" or profile.cardios
            ],
            weeks=[
                CommitmentWeekOut(
                    start=week, percent=commitment(week, week + timedelta(days=6)).percent
                )
                for week in weeks
            ],
        ),
    )
