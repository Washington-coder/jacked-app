"""Regras de sequência, semana e comprometimento. Funções puras, sem banco de dados."""

from collections.abc import Iterable, Mapping, Sequence
from dataclasses import dataclass, field
from datetime import date, timedelta
from typing import Literal

from app.catalog import GROUP_NAMES

DayStatus = Literal["done", "missed", "today", "future", "rest"]

DIET_TOLERANCE = 0.10
CARDIO_PER_WEEK = 2
COMMITMENT_WEEKS = 4


@dataclass(frozen=True, slots=True)
class Schedule:
    """Histórico dos dias de treino: (vale a partir de, dias da semana)."""

    versions: Sequence[tuple[date, frozenset[int]]]

    def is_planned(self, day: date) -> bool:
        current: frozenset[int] = frozenset()
        for start, weekdays in sorted(self.versions, key=lambda version: version[0]):
            if start > day:
                break
            current = weekdays
        return day.weekday() in current


@dataclass(frozen=True, slots=True)
class Streak:
    current: int
    record: int


@dataclass(frozen=True, slots=True)
class Ratio:
    done: int
    expected: int

    @property
    def percent(self) -> int | None:
        if self.expected == 0:
            return None
        return min(100, round(100 * self.done / self.expected))


def days_between(start: date, end: date) -> Iterable[date]:
    for offset in range((end - start).days + 1):
        yield start + timedelta(days=offset)


def monday_of(day: date) -> date:
    return day - timedelta(days=day.weekday())


def streak(schedule: Schedule, trained: set[date], today: date) -> Streak:
    """Treinos seguidos sem faltar. Descanso não quebra e o dia de hoje ainda pode ser feito."""
    if not trained and not schedule.versions:
        return Streak(0, 0)
    start = min([*trained, *(version[0] for version in schedule.versions)])
    current = record = 0
    for day in days_between(start, today):
        if day in trained:
            current += 1
            record = max(record, current)
        elif day < today and schedule.is_planned(day):
            current = 0
    return Streak(current, record)


def day_status(
    schedule: Schedule, trained: set[date], day: date, today: date, started_on: date
) -> DayStatus:
    if day in trained:
        return "done"
    if day < started_on or not schedule.is_planned(day):
        return "rest"
    if day == today:
        return "today"
    return "missed" if day < today else "future"


def diet_on_target(kcal: int, goal: int) -> bool:
    return abs(kcal - goal) <= goal * DIET_TOLERANCE


@dataclass(slots=True)
class WeekActivity:
    """O que a pessoa fez, com as datas que interessam ao cálculo."""

    trained: set[date] = field(default_factory=set)
    groups_by_day: Mapping[date, set[str]] = field(default_factory=dict)
    kcal_by_day: Mapping[date, int] = field(default_factory=dict)
    cardio_days: set[date] = field(default_factory=set)


@dataclass(frozen=True, slots=True)
class Commitment:
    training: Ratio
    body: Ratio
    diet: Ratio
    cardio: Ratio

    @property
    def percent(self) -> int | None:
        """Média simples dos itens que já têm o que medir."""
        values = [
            ratio.percent
            for ratio in (self.training, self.body, self.diet, self.cardio)
            if ratio.percent is not None
        ]
        return round(sum(values) / len(values)) if values else None


def commitment(
    schedule: Schedule,
    activity: WeekActivity,
    kcal_goal: int,
    wants_cardio: bool,
    started_on: date,
    today: date,
    first_day: date,
    last_day: date,
) -> Commitment:
    """Compara o combinado com o feito. Hoje só entra na conta depois de cumprido."""
    begin, end = max(first_day, started_on), min(last_day, today)
    training_done = training_expected = diet_done = diet_expected = 0
    for day in days_between(begin, end):
        trained = day in activity.trained
        planned = schedule.is_planned(day)
        training_done += trained and planned
        training_expected += planned and (trained or day < today)
        on_target = diet_on_target(activity.kcal_by_day.get(day, 0), kcal_goal)
        diet_done += on_target
        diet_expected += on_target or day < today

    body_done = body_expected = cardio_done = cardio_expected = 0
    week = monday_of(first_day)
    while week <= end:
        week_end = week + timedelta(days=6)
        groups: set[str] = set()
        cardio = 0
        for day in days_between(max(week, begin), min(week_end, end)):
            groups |= activity.groups_by_day.get(day, set())
            cardio += day in activity.cardio_days
        # São metas da semana toda, então só entram as semanas que já fecharam.
        if week >= started_on and week_end < today:
            body_done += len(groups)
            body_expected += len(GROUP_NAMES)
            if wants_cardio:
                cardio_done += min(cardio, CARDIO_PER_WEEK)
                cardio_expected += CARDIO_PER_WEEK
        week += timedelta(days=7)

    return Commitment(
        training=Ratio(training_done, training_expected),
        body=Ratio(body_done, body_expected),
        diet=Ratio(diet_done, diet_expected),
        cardio=Ratio(cardio_done, cardio_expected),
    )


@dataclass(frozen=True, slots=True)
class Point:
    day: date
    value: float


def percent_change(points: Sequence[Point]) -> float | None:
    if not points or points[0].value == 0:
        return None
    return round(100 * (points[-1].value / points[0].value - 1), 1)


def average_growth(series: Sequence[Sequence[Point]]) -> list[Point]:
    """Média, dia a dia, do aumento em % de cada exercício desde o começo do período."""
    usable = [points for points in series if points and points[0].value > 0]
    days = sorted({point.day for points in usable for point in points})
    result = []
    for day in days:
        growths = []
        for points in usable:
            past = [point.value for point in points if point.day <= day]
            growths.append(100 * (past[-1] / points[0].value - 1) if past else 0.0)
        result.append(Point(day, round(sum(growths) / len(growths), 1)))
    return result
