from collections.abc import Callable
from typing import Any

from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import WorkoutSet
from tests.conftest import ONBOARDING, Clock, register

Train = Callable[..., dict[str, Any]]


def test_private_screens_wait_for_the_onboarding(client: TestClient) -> None:
    register(client)

    assert client.get("/api/me").json()["profile"] is None
    assert client.get("/api/dashboard").status_code == 409


def test_onboarding_builds_the_plan(athlete: TestClient) -> None:
    me = athlete.get("/api/me").json()
    workout = athlete.get("/api/workouts/today").json()

    assert me["name"] == "Ana"
    assert me["profile"]["training_days"] == [0, 1, 3, 4]
    assert workout["state"] == "planned"
    assert workout["title"] == "Peito"
    assert workout["exercises"][0]["slug"] == "crucifixo"
    assert workout["cardio"]["slug"] in ONBOARDING["cardios"]


def test_onboarding_rejects_invalid_answers(client: TestClient) -> None:
    register(client)

    for change in (
        {"age": 11},
        {"name": "   "},
        {"training_days": []},
        {"training_days": [7]},
        {"favorite_exercises": ["voar"]},
        {"goal": "voar"},
    ):
        response = client.put("/api/onboarding", json={**ONBOARDING, **change})
        assert response.status_code == 422, change


def test_redoing_the_onboarding_keeps_the_history(
    athlete: TestClient, clock: Clock, train: Train
) -> None:
    train()
    clock.advance(2)
    athlete.put("/api/onboarding", json={**ONBOARDING, "training_days": [2, 5]})

    dashboard = athlete.get("/api/dashboard").json()

    assert dashboard["streak"]["record"] == 1
    assert [day["status"] for day in dashboard["week"]] == [
        "done",
        "missed",
        "today",
        "rest",
        "rest",
        "future",
        "rest",
    ]


def test_full_workout(athlete: TestClient, clock: Clock, train: Train) -> None:
    summary = train()

    assert summary["title"] == "Peito"
    assert summary["set_count"] > 0
    assert 0 < summary["exercise_count"] < summary["set_count"]
    assert summary["streak"] == {"current": 1, "record": 1}
    assert {"peito", "triceps"} <= set(summary["week_groups"])

    dashboard = athlete.get("/api/dashboard").json()
    assert dashboard["today_workout_id"] == summary["id"]
    assert dashboard["next_workout"]["title"] == "Costas"
    assert dashboard["next_workout"]["date"] == "2026-12-08"
    chest = next(item for item in dashboard["muscles"] if item["group"] == "peito")
    assert chest["trained_on"] == "2026-12-07"

    assert athlete.get("/api/workouts/today").json()["state"] == "done"
    assert athlete.post("/api/workouts/start").status_code == 409


def test_next_time_starts_from_the_last_load(
    athlete: TestClient, clock: Clock, train: Train
) -> None:
    first = athlete.get("/api/workouts/today").json()["exercises"][0]
    assert first["last"] is None
    train(extra=5)
    clock.advance(7)

    again = athlete.get("/api/workouts/today").json()["exercises"][0]

    assert again["weight"] == first["weight"] + 5
    assert again["last"] == {
        "date": "2026-12-07",
        "weight": first["weight"] + 5,
        "reps": first["reps"],
    }


def test_starting_twice_returns_the_same_workout(athlete: TestClient) -> None:
    first = athlete.post("/api/workouts/start").json()
    second = athlete.post("/api/workouts/start").json()

    assert first["id"] == second["id"]
    assert athlete.get("/api/dashboard").json()["next_workout"]["state"] == "in_progress"


def test_sets_can_be_repeated_undone_and_must_be_in_order(athlete: TestClient, db: Session) -> None:
    workout = athlete.post("/api/workouts/start").json()
    url = f"/api/workouts/{workout['id']}/sets"
    slug = workout["exercises"][0]["slug"]
    body = {"exercise": slug, "position": 0, "weight": 20, "reps": 10}

    athlete.put(url, json=body)
    athlete.put(url, json={**body, "reps": 12})

    assert db.scalar(select(func.count()).select_from(WorkoutSet)) == 1
    assert db.scalars(select(WorkoutSet.reps)).one() == 12
    assert athlete.put(url, json={**body, "position": 2}).status_code == 409
    assert athlete.put(url, json={**body, "exercise": "leg-press"}).status_code == 409
    assert athlete.delete(f"{url}/{slug}/last").json()["done_sets"] == 0


def test_empty_workout_cannot_be_finished(athlete: TestClient) -> None:
    workout = athlete.post("/api/workouts/start").json()

    assert athlete.post(f"/api/workouts/{workout['id']}/finish").status_code == 409


def test_forgotten_workout_is_closed_the_next_day(athlete: TestClient, clock: Clock) -> None:
    workout = athlete.post("/api/workouts/start").json()
    slug = workout["exercises"][0]["slug"]
    athlete.put(
        f"/api/workouts/{workout['id']}/sets",
        json={"exercise": slug, "position": 0, "weight": 20, "reps": 10},
    )
    clock.advance(1)

    dashboard = athlete.get("/api/dashboard").json()

    assert dashboard["streak"]["current"] == 1
    assert dashboard["next_workout"]["title"] == "Costas"
    assert dashboard["next_workout"]["state"] == "planned"


def test_missed_day_breaks_the_streak(athlete: TestClient, clock: Clock, train: Train) -> None:
    train()
    clock.advance(3)

    dashboard = athlete.get("/api/dashboard").json()

    assert dashboard["streak"] == {"current": 0, "record": 1}
    assert dashboard["week"][1]["status"] == "missed"


def test_rest_day_shows_the_next_workout(athlete: TestClient, clock: Clock) -> None:
    clock.advance(2)

    workout = athlete.get("/api/workouts/today").json()

    assert workout["date"] == "2026-12-10"
    assert workout["state"] == "planned"
    assert athlete.post("/api/workouts/start").json()["date"] == "2026-12-09"


def test_cardio(athlete: TestClient) -> None:
    done = athlete.put("/api/cardio/today", json={"cardio": "remo", "minutes": 25}).json()
    assert done == {"slug": "remo", "minutes": 25, "done": True}
    assert athlete.get("/api/workouts/today").json()["cardio"] == done

    athlete.delete("/api/cardio/today")
    assert athlete.get("/api/workouts/today").json()["cardio"]["done"] is False


def test_people_cannot_touch_each_others_workouts(athlete: TestClient, train: Train) -> None:
    workout_id = train()["id"]
    register(athlete, "bia@example.com")
    athlete.put("/api/onboarding", json={**ONBOARDING, "name": "Bia"})

    assert athlete.get(f"/api/workouts/{workout_id}/summary").status_code == 404
    assert athlete.post(f"/api/workouts/{workout_id}/finish").status_code == 404
    assert athlete.get("/api/dashboard").json()["streak"]["record"] == 0


def test_progress(athlete: TestClient, clock: Clock, train: Train) -> None:
    athlete.put("/api/body-weight/today", json={"kg": 60})
    train()
    clock.advance(7)
    train(extra=5)
    athlete.put("/api/body-weight/today", json={"kg": 60.5})
    athlete.put("/api/body-weight/today", json={"kg": 61.5})

    progress = athlete.get("/api/progress", params={"period": "1m"}).json()

    chest = next(item for item in progress["groups"] if item["group"] == "peito")
    legs = next(item for item in progress["groups"] if item["group"] == "panturrilhas")
    assert chest["change_percent"] > 0
    assert chest["average"][0]["value"] == 0
    assert chest["exercises"][0]["change_percent"] > 0
    assert legs["change_percent"] is None
    assert progress["body"]["change_kg"] == 1.5
    assert progress["body"]["change_percent"] == 2.5
    assert len(progress["body"]["points"]) == 2
