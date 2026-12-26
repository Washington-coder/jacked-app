import json
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.services.calories import (
    OpenRouterEstimator,
    TableEstimator,
    build_estimator,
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


def openrouter(
    reply: httpx.Response | Exception,
) -> tuple[OpenRouterEstimator, list[httpx.Request]]:
    requests: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        requests.append(request)
        if isinstance(reply, Exception):
            raise reply
        return reply

    client = httpx.Client(base_url="http://ia.test/v1", transport=httpx.MockTransport(handler))
    return OpenRouterEstimator(client, ["a/b:free", "openrouter/free"], TableEstimator()), requests


def answer(content: str | None, finish_reason: str = "stop") -> httpx.Response:
    choice = {"finish_reason": finish_reason, "message": {"role": "assistant", "content": content}}
    return httpx.Response(200, json={"model": "a/b:free", "choices": [choice]})


FOODS = json.dumps(
    {
        "foods": [
            {"name": "Tucumã", "grams": 200, "kcal_per_100g": 262},
            {"name": "Tapioca", "grams": 200, "kcal_per_100g": 5000},
        ]
    }
)


@pytest.mark.parametrize("content", [FOODS, f"Aqui está:\n```json\n{FOODS}\n```"])
def test_ai_only_names_the_foods_and_the_code_does_the_math(content: str) -> None:
    estimator, requests = openrouter(answer(content))

    estimate = estimator.from_description("X-caboquinho", 300)

    assert estimate.source == "ia"
    assert [item.grams for item in estimate.items] == [150, 150]
    assert [item.kcal_per_100g for item in estimate.items] == [262, 900]
    assert str(requests[0].url) == "http://ia.test/v1/chat/completions"
    body = json.loads(requests[0].content)
    assert body["models"] == ["a/b:free", "openrouter/free"]
    assert "X-caboquinho" in body["messages"][1]["content"]


@pytest.mark.parametrize(
    "reply",
    [
        httpx.ConnectError("sem internet"),
        httpx.ReadTimeout("demorou"),
        httpx.Response(429, json={"error": {"code": 429, "message": "cota"}}),
        httpx.Response(200, json={"error": {"code": 502, "message": "caiu"}}),
        answer(FOODS, "length"),
        answer(None),
        answer("não sei"),
        answer('{"foods": []}'),
    ],
)
def test_table_is_used_when_the_ai_fails(reply: httpx.Response | Exception) -> None:
    estimator, _ = openrouter(reply)

    assert estimator.from_description("arroz", 100).source == "tabela"
    assert estimator.from_items([("arroz", 100)]).items[0].kcal_per_100g == 128


def test_key_turns_the_ai_on_with_free_models_only() -> None:
    settings = Settings(openrouter_api_key="chave")
    estimator = build_estimator(settings)

    assert isinstance(estimator, OpenRouterEstimator)
    assert estimator._client.headers["Authorization"] == "Bearer chave"
    assert all(m.endswith(":free") or m == "openrouter/free" for m in settings.openrouter_models)
