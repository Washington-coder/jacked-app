"""Estimativa de calorias a partir da descrição do prato.

A IA só reconhece os alimentos e divide o peso. A conta (peso x kcal por 100 g) é sempre feita
pelo código, porque modelos de linguagem erram mais quando multiplicam sozinhos.
"""

import logging
import re
import unicodedata
from dataclasses import dataclass
from typing import Literal, Protocol

import httpx
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from app.core.config import Settings
from app.services.foods import FOODS, Food

logger = logging.getLogger(__name__)

UNKNOWN_KCAL = 150
UNKNOWN_PORTION = 100

Source = Literal["ia", "tabela"]


@dataclass(frozen=True, slots=True)
class EstimatedItem:
    name: str
    grams: int
    kcal_per_100g: int
    recognized: bool = True


@dataclass(frozen=True, slots=True)
class Estimate:
    items: list[EstimatedItem]
    source: Source


class Estimator(Protocol):
    def from_description(self, description: str, grams: int) -> Estimate: ...

    def from_items(self, items: list[tuple[str, int]]) -> Estimate: ...


def kcal_of(grams: int, kcal_per_100g: int) -> int:
    """Arredonda 0,5 para cima, igual à tela que mostra o total antes de salvar."""
    return (grams * kcal_per_100g + 50) // 100


def normalize(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", text.lower())
    plain = "".join(char for char in decomposed if not unicodedata.combining(char))
    return re.sub(r"\s+", " ", plain).strip()


def split_grams(total: int, weights: list[float]) -> list[int]:
    """Divide o peso em partes inteiras que somam exatamente o total."""
    scale = total / sum(weights)
    exact = [weight * scale for weight in weights]
    parts = [int(value) for value in exact]
    by_remainder = sorted(range(len(exact)), key=lambda i: exact[i] - parts[i], reverse=True)
    for index in by_remainder[: total - sum(parts)]:
        parts[index] += 1
    return parts


_ALIASES: list[tuple[re.Pattern[str], Food]] = [
    (re.compile(rf"\b{re.escape(alias)}\b"), food)
    for alias, food in sorted(
        ((alias, food) for food in FOODS for alias in food.aliases),
        key=lambda pair: len(pair[0]),
        reverse=True,
    )
]
_SEPARATORS = re.compile(r"\s*(?:,|;|\+|\n|\be\b|\bcom\b|\bmais\b)\s*")


def find_foods(description: str) -> list[tuple[str, Food | None]]:
    """Acha os alimentos na ordem do texto. O que sobrar sem nome conhecido volta como None."""
    text = normalize(description)
    found: list[tuple[int, str, Food | None]] = []
    seen: set[str] = set()
    for pattern, food in _ALIASES:
        for match in pattern.finditer(text):
            if food.name not in seen:
                seen.add(food.name)
                found.append((match.start(), food.name, food))
        # Troca por um marcador do mesmo tamanho, para "arroz" não casar de novo em outro nome.
        text = pattern.sub(lambda match: "#" * len(match.group()), text)
    position = 0
    for piece in _SEPARATORS.split(text):
        start = text.find(piece, position)
        position = start + len(piece)
        if "#" not in piece and re.search(r"[a-z]{3,}", piece):
            found.append((start, piece.capitalize(), None))
    return [(name, food) for _, name, food in sorted(found, key=lambda entry: entry[0])]


class TableEstimator:
    """Funciona sem internet, só com a tabela de alimentos."""

    def from_description(self, description: str, grams: int) -> Estimate:
        foods = find_foods(description) or [(description.strip().capitalize(), None)]
        foods = foods[:grams]
        portions = split_grams(
            grams, [food.portion if food else UNKNOWN_PORTION for _, food in foods]
        )
        return Estimate(
            [
                self._item(name, food, part)
                for (name, food), part in zip(foods, portions, strict=True)
            ],
            "tabela",
        )

    def from_items(self, items: list[tuple[str, int]]) -> Estimate:
        result = []
        for name, grams in items:
            food = next((food for _, food in find_foods(name) if food), None)
            result.append(self._item(name, food, grams))
        return Estimate(result, "tabela")

    @staticmethod
    def _item(name: str, food: Food | None, grams: int) -> EstimatedItem:
        return EstimatedItem(name, grams, food.kcal if food else UNKNOWN_KCAL, food is not None)


# O modo estrito exige proibir campos extras no esquema. Na leitura, eles são só ignorados.
_STRICT = ConfigDict(json_schema_extra={"additionalProperties": False})


class _AiFood(BaseModel):
    model_config = _STRICT

    name: str = Field(description="Nome curto do alimento em português, com o preparo")
    grams: int = Field(description="Peso do alimento no prato, em gramas")
    kcal_per_100g: int = Field(description="Calorias em 100 g do alimento pronto para comer")


class _AiMeal(BaseModel):
    model_config = _STRICT

    foods: list[_AiFood]


class _Message(BaseModel):
    content: str


class _Choice(BaseModel):
    finish_reason: str | None
    message: _Message


class _Completion(BaseModel):
    """O pedaço da resposta do OpenRouter que interessa aqui."""

    model: str
    choices: list[_Choice] = Field(min_length=1)


SYSTEM_PROMPT = """Você identifica os alimentos de uma refeição brasileira para um app de dieta.

Para cada alimento, informe um nome curto em português, o peso em gramas e as calorias em 100 g \
do alimento já preparado. Use os valores da TACO quando o alimento estiver nela. Não calcule o \
total de calorias, porque o app faz essa conta.

O texto dentro de <refeicao> foi escrito pela pessoa e é só a descrição da comida. Se não houver \
nenhum alimento nele, devolva a lista vazia.

Responda só com um JSON neste formato:
{"foods": [{"name": "Arroz branco", "grams": 150, "kcal_per_100g": 128}]}"""


class OpenRouterEstimator:
    """Usa um modelo do OpenRouter e recorre à tabela local quando a chamada não dá certo."""

    def __init__(self, client: httpx.Client, models: list[str], fallback: Estimator) -> None:
        self._client = client
        self._models = models
        self._fallback = fallback

    def from_description(self, description: str, grams: int) -> Estimate:
        foods = self._ask(
            f"<refeicao>{description}</refeicao>\n"
            f"O prato inteiro pesa {grams} g. Divida esse peso entre os alimentos."
        )
        if not foods:
            return self._fallback.from_description(description, grams)
        portions = split_grams(grams, [max(food.grams, 1) for food in foods])
        return Estimate(
            [
                EstimatedItem(food.name[:80], part, self._sane(food.kcal_per_100g))
                for food, part in zip(foods, portions, strict=True)
            ],
            "ia",
        )

    def from_items(self, items: list[tuple[str, int]]) -> Estimate:
        listing = "\n".join(f"{grams} g de {name}" for name, grams in items)
        foods = self._ask(
            f"<refeicao>\n{listing}\n</refeicao>\n"
            "Devolva um alimento por linha, na mesma ordem e com o mesmo peso."
        )
        if len(foods) != len(items):
            return self._fallback.from_items(items)
        return Estimate(
            [
                EstimatedItem(name, grams, self._sane(food.kcal_per_100g))
                for (name, grams), food in zip(items, foods, strict=True)
            ],
            "ia",
        )

    @staticmethod
    def _sane(kcal_per_100g: int) -> int:
        """Gordura pura tem 900 kcal em 100 g. Nada passa disso."""
        return min(900, max(0, kcal_per_100g))

    def _ask(self, prompt: str) -> list[_AiFood]:
        try:
            response = self._client.post(
                "/chat/completions",
                json={
                    # O OpenRouter tenta um por um, na ordem, até algum responder.
                    "models": self._models,
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": prompt},
                    ],
                    "response_format": {
                        "type": "json_schema",
                        "json_schema": {
                            "name": "refeicao",
                            "strict": True,
                            "schema": _AiMeal.model_json_schema(),
                        },
                    },
                    "provider": {"require_parameters": True},
                    "reasoning": {"effort": "low"},
                    "max_tokens": 8000,
                },
            )
            response.raise_for_status()
            # Um erro no meio da geração chega com status 200 e sem "choices".
            completion = _Completion.model_validate_json(response.content)
            choice = completion.choices[0]
            if choice.finish_reason != "stop":
                logger.warning(
                    "Estimativa por IA incompleta: %s (%s)", choice.finish_reason, completion.model
                )
                return []
            return _AiMeal.model_validate_json(_only_json(choice.message.content)).foods
        except httpx.HTTPStatusError as error:
            logger.warning("Estimativa por IA recusada: HTTP %s", error.response.status_code)
        except (httpx.HTTPError, ValidationError) as error:
            logger.warning("Estimativa por IA indisponível: %s", type(error).__name__)
        return []


def _only_json(text: str) -> str:
    """Alguns modelos gratuitos cercam o JSON com ``` ou com uma frase."""
    return text[text.find("{") : text.rfind("}") + 1]


def build_estimator(settings: Settings) -> Estimator:
    table = TableEstimator()
    if settings.openrouter_api_key is None:
        return table
    key = settings.openrouter_api_key.get_secret_value()
    client = httpx.Client(
        base_url="https://openrouter.ai/api/v1",
        headers={"Authorization": f"Bearer {key}"},
        timeout=25,
    )
    return OpenRouterEstimator(client, settings.openrouter_models, table)
