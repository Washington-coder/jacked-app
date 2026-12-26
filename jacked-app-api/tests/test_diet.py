from types import SimpleNamespace
from typing import Any
from unittest.mock import Mock

import anthropic
import httpx
import pytest
from fastapi.testclient import TestClient

from app.services.calories import (
    ClaudeEstimator,
    TableEstimator,
    _AiFood,
    _AiMeal,
    find_foods,
    split_grams,
)
from tests.conftest import ONBOARDING, Clock, register

PLATE = {"description": "Arroz, feijão, frango grelhado e tomate", "grams": 450}


def meal(kcal: int, description: str = "Prato") -> dict[str, Any]:
    items = [{"name": "Comida", "grams": kcal, "kcal_per_100g": 100}]
    return {"meal_type": "almoco", "description": description, "items": items}


def test_split_grams_always_adds_up() -> None:
    assert split_grams(450, [180, 100, 140, 30]) == [180, 100, 140, 30]
    assert sum(split_grams(100, [1, 1, 1])) == 100


@pytest.mark.parametrize(
    ("description", "expected"),
    [
        ("arroz integral com ovo frito", ["Arroz integral", "Ovo frito"]),
        ("PÃO DE QUEIJO e café", ["Pão de queijo", "Café"]),
        ("batata-doce, brócolis", ["Batata-doce", "Brócolis"]),
        ("arroz e jambu", ["Arroz branco", "Jambu"]),
        ("arroz, arroz", ["Arroz branco"]),
    ],
)
def test_find_foods(description: str, expected: list[str]) -> None:
    assert [name for name, _ in find_foods(description)] == expected


def test_estimate_a_whole_plate(athlete: TestClient) -> None:
    estimate = athlete.post("/api/meals/estimate", json=PLATE).json()

    assert estimate["source"] == "tabela"
    assert estimate["kcal"] == 534
    assert [item["grams"] for item in estimate["items"]] == [180, 100, 140, 30]


def test_estimate_item_by_item_flags_unknown_foods(athlete: TestClient) -> None:
    items = [{"name": "Banana", "grams": 100}, {"name": "Xibiu", "grams": 50}]

    estimate = athlete.post("/api/meals/estimate/items", json={"items": items}).json()

    assert [item["kcal"] for item in estimate["items"]] == [98, 75]
    assert [item["recognized"] for item in estimate["items"]] == [True, False]


def test_meals_are_saved_with_calories_computed_by_the_api(athlete: TestClient) -> None:
    estimate = athlete.post("/api/meals/estimate", json=PLATE).json()
    saved = athlete.post(
        "/api/meals",
        json={
            "meal_type": "jantar",
            "description": PLATE["description"],
            "items": estimate["items"],
        },
    )

    assert saved.status_code == 201
    assert (saved.json()["kcal"], saved.json()["grams"]) == (534, 450)
    today = athlete.get("/api/meals/today").json()
    assert today["today"]["kcal"] == 534
    assert athlete.get("/api/meals/recent").json() == [PLATE]

    assert athlete.delete(f"/api/meals/{saved.json()['id']}").status_code == 204
    assert athlete.get("/api/meals/today").json()["today"]["kcal"] == 0


def test_history_marks_days_inside_and_outside_the_goal(athlete: TestClient, clock: Clock) -> None:
    athlete.patch("/api/profile", json={"kcal_goal": 2000})
    athlete.post("/api/meals", json=meal(1900))
    clock.advance(1)
    athlete.post("/api/meals", json=meal(1000))
    clock.advance(1)

    history = athlete.get("/api/meals/history").json()
    week = athlete.get("/api/meals/today").json()["week"]

    assert [day["status"] for day in history["days"]] == ["done", "missed", "today"]
    assert [day["status"] for day in week] == ["done", "missed", "today", *["future"] * 4]


def test_people_cannot_delete_each_others_meals(athlete: TestClient) -> None:
    meal_id = athlete.post("/api/meals", json=meal(500)).json()["id"]
    register(athlete, "bia@example.com")
    athlete.put("/api/onboarding", json=ONBOARDING)

    assert athlete.delete(f"/api/meals/{meal_id}").status_code == 404
    assert athlete.get("/api/meals/recent").json() == []


def claude(**response: Any) -> tuple[ClaudeEstimator, Mock]:
    client = Mock()
    client.beta.messages.parse = Mock(**response)
    return ClaudeEstimator(client, "claude-opus-5-6", TableEstimator()), client.beta.messages.parse


def answer(foods: list[_AiFood], stop_reason: str = "end_turn") -> SimpleNamespace:
    return SimpleNamespace(stop_reason=stop_reason, parsed_output=_AiMeal(foods=foods))


def test_ai_only_names_the_foods_and_the_code_does_the_math() -> None:
    foods = [
        _AiFood(name="Tucumã", grams=200, kcal_per_100g=262),
        _AiFood(name="Tapioca", grams=200, kcal_per_100g=5000),
    ]
    estimator, call = claude(return_value=answer(foods))

    estimate = estimator.from_description("X-caboquinho", 300)

    assert estimate.source == "ia"
    assert [item.grams for item in estimate.items] == [150, 150]
    assert [item.kcal_per_100g for item in estimate.items] == [262, 900]
    assert "X-caboquinho" in call.call_args.kwargs["messages"][0]["content"]


@pytest.mark.parametrize(
    "response",
    [
        {"side_effect": anthropic.APIConnectionError(request=httpx.Request("POST", "http://x"))},
        {"side_effect": ValueError("json")},
        {"return_value": answer([], "refusal")},
        {"return_value": answer([])},
    ],
)
def test_table_is_used_when_the_ai_fails(response: dict[str, Any]) -> None:
    estimator, _ = claude(**response)

    assert estimator.from_description("arroz", 100).source == "tabela"
    assert estimator.from_items([("arroz", 100)]).items[0].kcal_per_100g == 128
