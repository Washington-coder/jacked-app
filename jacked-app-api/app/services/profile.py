from datetime import date

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.models import PlanDay, Profile, TrainingSchedule, User
from app.schemas.auth import UserOut
from app.schemas.profile import OnboardingIn, ProfileOut
from app.services.plan import build_plan, initial_kcal_goal
from app.services.stats import Schedule


def load_schedule(db: Session, user_id: str) -> Schedule:
    rows = db.scalars(select(TrainingSchedule).where(TrainingSchedule.user_id == user_id))
    return Schedule([(row.effective_from, frozenset(row.weekdays)) for row in rows])


def save_onboarding(db: Session, user: User, data: OnboardingIn, today: date) -> None:
    """Cria o perfil e o plano. Se já existirem, refaz o plano a partir de hoje."""
    weekdays = sorted(set(data.training_days))
    profile = user.profile
    user.name = data.name
    if profile is None:
        profile = Profile(
            user=user,
            started_on=today,
            kcal_goal=initial_kcal_goal(data.goal, data.sex, data.age),
        )
        db.add(profile)
    elif (profile.goal, profile.sex) != (data.goal, data.sex):
        profile.kcal_goal = initial_kcal_goal(data.goal, data.sex, data.age)
    profile.goal = data.goal
    profile.age = data.age
    profile.sex = data.sex
    profile.favorite_exercises = list(dict.fromkeys(data.favorite_exercises))
    profile.cardios = list(dict.fromkeys(data.cardios))

    schedule = db.scalar(
        select(TrainingSchedule).where(
            TrainingSchedule.user_id == user.id, TrainingSchedule.effective_from == today
        )
    )
    if schedule is None:
        schedule = TrainingSchedule(user_id=user.id, effective_from=today)
        db.add(schedule)
    schedule.weekdays = weekdays

    db.execute(delete(PlanDay).where(PlanDay.user_id == user.id))
    db.add_all(
        PlanDay(
            user_id=user.id,
            weekday=day.weekday,
            title=day.title,
            groups=day.groups,
            exercises=day.exercises,
        )
        for day in build_plan(weekdays, data.goal, data.favorite_exercises)
    )
    db.commit()


def user_out(db: Session, user: User) -> UserOut:
    profile = user.profile
    training_days = db.scalars(
        select(PlanDay.weekday).where(PlanDay.user_id == user.id).order_by(PlanDay.weekday)
    ).all()
    return UserOut(
        id=user.id,
        email=user.email,
        name=user.name,
        profile=ProfileOut.model_validate(
            {
                "goal": profile.goal,
                "age": profile.age,
                "sex": profile.sex,
                "training_days": list(training_days),
                "favorite_exercises": profile.favorite_exercises,
                "cardios": profile.cardios,
                "kcal_goal": profile.kcal_goal,
                "started_on": profile.started_on,
            }
        )
        if profile
        else None,
    )
