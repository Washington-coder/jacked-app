"""Monta o plano da semana a partir dos dias, do objetivo e dos exercícios favoritos."""

from dataclasses import dataclass
from typing import Any

from app.catalog import Exercise, exercises_of


@dataclass(frozen=True, slots=True)
class Split:
    title: str
    slots: tuple[tuple[str, int], ...]
    """Quantos exercícios de cada grupo muscular."""

    @property
    def groups(self) -> list[str]:
        return [group for group, _ in self.slots]


CHEST = Split("Peito", (("peito", 4), ("triceps", 3)))
BACK = Split("Costas", (("costas", 4), ("biceps", 3), ("antebraco", 1)))
LEGS = Split("Pernas", (("quadriceps", 3), ("posterior", 2), ("gluteos", 1), ("panturrilhas", 1)))
SHOULDERS = Split("Ombros", (("ombros", 4), ("abdomen", 3)))
ARMS = Split("Braços", (("biceps", 3), ("triceps", 3), ("antebraco", 1)))
GLUTES = Split("Glúteos", (("gluteos", 3), ("posterior", 2), ("panturrilhas", 1)))
CORE = Split("Abdômen", (("abdomen", 4), ("panturrilhas", 2)))
FULL_BODY = Split(
    "Corpo todo",
    (
        ("quadriceps", 1),
        ("peito", 1),
        ("costas", 1),
        ("posterior", 1),
        ("ombros", 1),
        ("gluteos", 1),
        ("biceps", 1),
        ("triceps", 1),
        ("antebraco", 1),
        ("panturrilhas", 1),
        ("abdomen", 1),
    ),
)
UPPER = Split(
    "Superior",
    (
        ("peito", 2),
        ("costas", 2),
        ("ombros", 1),
        ("biceps", 1),
        ("triceps", 1),
        ("antebraco", 1),
    ),
)
LOWER = Split(
    "Inferior",
    (("quadriceps", 2), ("posterior", 1), ("gluteos", 1), ("panturrilhas", 1), ("abdomen", 1)),
)
PUSH = Split("Peito", (("peito", 3), ("ombros", 2), ("triceps", 2)))
LEGS_AND_CORE = Split(
    "Pernas",
    (("quadriceps", 2), ("posterior", 2), ("gluteos", 1), ("panturrilhas", 1), ("abdomen", 1)),
)

# Toda opção passa por todos os grupos musculares na semana.
SPLITS: dict[int, tuple[Split, ...]] = {
    1: (FULL_BODY,),
    2: (UPPER, LOWER),
    3: (PUSH, BACK, LEGS_AND_CORE),
    4: (CHEST, BACK, LEGS, SHOULDERS),
    5: (CHEST, BACK, LEGS, SHOULDERS, ARMS),
    6: (CHEST, BACK, LEGS, SHOULDERS, ARMS, GLUTES),
    7: (CHEST, BACK, LEGS, SHOULDERS, ARMS, GLUTES, CORE),
}

# (séries, repetições) para exercícios compostos e isolados.
VOLUME: dict[str, tuple[tuple[int, int], tuple[int, int]]] = {
    "ganhar-massa": ((4, 8), (3, 12)),
    "perder-peso": ((3, 12), (3, 15)),
    "cuidar-da-saude": ((3, 10), (2, 12)),
}


@dataclass(frozen=True, slots=True)
class PlannedDay:
    weekday: int
    title: str
    groups: list[str]
    exercises: list[dict[str, Any]]


def _pick(group: str, count: int, favorites: set[str]) -> list[Exercise]:
    """Favoritos primeiro, depois a ordem do catálogo."""
    return sorted(exercises_of(group), key=lambda exercise: exercise.slug not in favorites)[:count]


def build_plan(weekdays: list[int], goal: str, favorites: list[str]) -> list[PlannedDay]:
    compound, isolated = VOLUME[goal]
    chosen = set(favorites)
    days = sorted(set(weekdays))
    plan = []
    for weekday, split in zip(days, SPLITS[len(days)], strict=True):
        exercises = []
        for group, count in split.slots:
            for exercise in _pick(group, count, chosen):
                sets, reps = compound if exercise.compound else isolated
                exercises.append({"slug": exercise.slug, "sets": sets, "reps": reps})
        plan.append(PlannedDay(weekday, split.title, split.groups, exercises))
    return plan


def initial_kcal_goal(goal: str, sex: str, age: int) -> int:
    """Ponto de partida aproximado, sem peso nem altura. A pessoa ajusta na tela de dieta."""
    base = {"masculino": 2400, "feminino": 1900}.get(sex, 2150)
    base += {"ganhar-massa": 300, "perder-peso": -400, "cuidar-da-saude": 0}[goal]
    if age >= 50:
        base -= 150
    return base
