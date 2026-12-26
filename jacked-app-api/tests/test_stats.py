from datetime import date, timedelta

import pytest

from app.services.stats import (
    Point,
    Schedule,
    Streak,
    WeekActivity,
    average_growth,
    commitment,
    day_status,
    diet_on_target,
    percent_change,
    streak,
)

MONDAY = date(2026, 12, 7)
SCHEDULE = Schedule([(MONDAY, frozenset({0, 1, 3, 4}))])


def day(offset: int) -> date:
    return MONDAY + timedelta(days=offset)


@pytest.mark.parametrize(
    ("trained", "today", "expected"),
    [
        ([], 0, Streak(0, 0)),
        ([0, 1], 2, Streak(2, 2)),  # quarta é descanso
        ([0, 1], 3, Streak(2, 2)),  # quinta ainda pode ser feita
        ([0, 1], 4, Streak(0, 2)),  # faltou na quinta
        ([0, 1, 4], 4, Streak(1, 2)),
        ([0, 1, 2], 2, Streak(3, 3)),  # treino extra também conta
    ],
)
def test_streak(trained: list[int], today: int, expected: Streak) -> None:
    assert streak(SCHEDULE, {day(offset) for offset in trained}, day(today)) == expected


def test_changing_training_days_keeps_the_past() -> None:
    changed = Schedule([(MONDAY, frozenset({0, 1})), (day(7), frozenset({2}))])

    assert changed.is_planned(day(1))
    assert not changed.is_planned(day(8))
    assert changed.is_planned(day(9))
    assert not changed.is_planned(day(-7))


def test_day_status() -> None:
    trained = {day(0)}
    statuses = [day_status(SCHEDULE, trained, day(n), day(3), MONDAY) for n in range(7)]

    assert statuses == ["done", "missed", "rest", "today", "future", "rest", "rest"]


@pytest.mark.parametrize(
    ("kcal", "expected"), [(1799, False), (1800, True), (2200, True), (2201, False)]
)
def test_diet_target_has_ten_percent_tolerance(kcal: int, expected: bool) -> None:
    assert diet_on_target(kcal, 2000) is expected


def test_commitment_averages_only_what_can_be_measured() -> None:
    activity = WeekActivity(trained={day(0)}, kcal_by_day={day(0): 2000})

    result = commitment(
        SCHEDULE,
        activity,
        kcal_goal=2000,
        wants_cardio=True,
        started_on=MONDAY,
        today=day(2),
        first_day=MONDAY,
        last_day=day(6),
    )

    assert result.training.percent == 50  # fez segunda, faltou terça
    assert result.diet.percent == 50
    assert result.body.percent is None  # a semana ainda não fechou
    assert result.cardio.percent is None
    assert result.percent == 50


def test_commitment_of_a_closed_week() -> None:
    activity = WeekActivity(
        trained={day(0), day(1), day(3), day(4)},
        groups_by_day={day(0): {"peito", "triceps"}, day(1): {"costas", "biceps", "peito"}},
        cardio_days={day(2), day(5), day(6)},
    )

    result = commitment(
        SCHEDULE,
        activity,
        kcal_goal=2000,
        wants_cardio=True,
        started_on=MONDAY,
        today=day(7),
        first_day=MONDAY,
        last_day=day(6),
    )

    assert (result.training.percent, result.body.percent) == (100, 40)
    assert (result.cardio.percent, result.diet.percent) == (100, 0)
    assert result.percent == 60


def test_growth() -> None:
    bench = [Point(day(0), 50), Point(day(7), 60)]
    fly = [Point(day(0), 10), Point(day(7), 10)]

    assert percent_change(bench) == 20
    assert percent_change([]) is None
    assert [point.value for point in average_growth([bench, fly])] == [0, 10]
