from pathlib import Path

from app.catalog import EXERCISES

GIFS = Path(__file__).parents[2] / "jacked-app" / "public" / "exercises"


def test_every_exercise_has_its_gif_in_the_site() -> None:
    assert all(exercise.has_gif for exercise in EXERCISES.values())
    assert {gif.stem for gif in GIFS.glob("*.gif")} == set(EXERCISES)
