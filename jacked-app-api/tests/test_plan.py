import pytest

from app.catalog import EXERCISES, GROUP_NAMES, exercises_of
from app.services.plan import SPLITS, build_plan, initial_kcal_goal


@pytest.mark.parametrize("count", range(1, 8))
def test_every_week_trains_all_groups(count: int) -> None:
    plan = build_plan(list(range(count)), "ganhar-massa", [])

    groups = {EXERCISES[item["slug"]].group for day in plan for item in day.exercises}
    assert groups == set(GROUP_NAMES)
    assert [day.weekday for day in plan] == list(range(count))
    for day in plan:
        slugs = [item["slug"] for item in day.exercises]
        assert len(slugs) == len(set(slugs))


def test_catalog_has_enough_exercises_for_every_split() -> None:
    for splits in SPLITS.values():
        for split in splits:
            for group, count in split.slots:
                assert len(exercises_of(group)) >= count


def test_favorites_come_first() -> None:
    plan = build_plan([0, 1, 3, 4], "ganhar-massa", ["mergulho", "flexao-de-braco"])

    chest = next(day for day in plan if day.title == "Peito")
    slugs = [item["slug"] for item in chest.exercises]
    assert slugs[0] == "flexao-de-braco"
    assert "mergulho" in slugs


def test_goal_changes_volume_and_calories() -> None:
    gain = build_plan([0], "ganhar-massa", [])[0].exercises[0]
    lose = build_plan([0], "perder-peso", [])[0].exercises[0]

    assert (gain["sets"], gain["reps"]) == (4, 8)
    assert (lose["sets"], lose["reps"]) == (3, 12)
    assert initial_kcal_goal("ganhar-massa", "masculino", 28) > initial_kcal_goal(
        "perder-peso", "masculino", 28
    )
