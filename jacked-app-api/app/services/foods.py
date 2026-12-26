"""Alimentos comuns no Brasil, com kcal por 100 g.

Valores arredondados da TACO (Tabela Brasileira de Composição de Alimentos, NEPA/UNICAMP).
Os marcados com ~ não estão na TACO e são estimativas.
"""

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Food:
    name: str
    kcal: int
    portion: int
    """Peso típico no prato, em gramas. Serve para dividir o peso total entre os alimentos."""
    aliases: tuple[str, ...]


FOODS: tuple[Food, ...] = (
    Food("Arroz branco", 128, 180, ("arroz branco", "arroz")),
    Food("Arroz integral", 124, 180, ("arroz integral",)),
    Food("Arroz carreteiro", 154, 300, ("arroz carreteiro", "carreteiro")),
    Food("Feijão carioca", 76, 100, ("feijao carioca", "feijao")),
    Food("Feijão preto", 77, 100, ("feijao preto",)),
    Food("Feijão tropeiro", 152, 150, ("feijao tropeiro", "tropeiro")),
    Food("Feijoada", 117, 350, ("feijoada",)),
    Food("Lentilha", 93, 100, ("lentilha",)),
    Food("Peito de frango grelhado", 159, 140, ("peito de frango", "frango grelhado", "file de frango", "frango")),
    Food("Frango à milanesa", 221, 140, ("frango a milanesa", "frango empanado")),
    Food("Coxa de frango assada", 215, 120, ("coxa de frango", "frango assado", "sobrecoxa")),
    Food("Carne moída", 212, 120, ("carne moida",)),
    Food("Bife grelhado", 219, 120, ("bife", "patinho", "alcatra", "carne grelhada", "carne")),
    Food("Picanha grelhada", 289, 150, ("picanha", "churrasco")),
    Food("Carne seca", 313, 80, ("carne seca", "charque", "jaba")),
    Food("Costela assada", 373, 180, ("costela",)),
    Food("Hambúrguer grelhado", 210, 100, ("hamburguer",)),
    Food("Lombo de porco", 210, 120, ("lombo", "carne de porco", "porco")),
    Food("Bisteca de porco", 280, 120, ("bisteca",)),
    Food("Peixe grelhado", 154, 140, ("peixe grelhado", "tilapia", "pescada", "peixe")),
    Food("Salmão grelhado", 243, 140, ("salmao",)),
    Food("Atum em conserva", 166, 80, ("atum",)),
    Food("Ovo cozido", 146, 100, ("ovo cozido", "ovos cozidos", "ovos mexidos", "ovos", "ovo")),
    Food("Ovo frito", 240, 50, ("ovo frito", "ovos fritos")),
    Food("Omelete", 170, 120, ("omelete",)),  # ~
    Food("Macarrão ao sugo", 120, 250, ("macarrao", "espaguete", "massa")),
    Food("Macarrão à bolonhesa", 120, 350, ("macarrao a bolonhesa", "macarronada", "macarrao com carne moida")),
    Food("Lasanha", 165, 300, ("lasanha",)),  # ~
    Food("Batata cozida", 52, 150, ("batata cozida", "batata inglesa", "batata")),
    Food("Batata frita", 267, 100, ("batata frita", "batatas fritas")),
    Food("Batata-doce", 77, 150, ("batata doce", "batata-doce")),
    Food("Purê de batata", 90, 150, ("pure de batata", "pure")),  # ~
    Food("Mandioca cozida", 125, 120, ("mandioca", "macaxeira", "aipim")),
    Food("Farofa", 406, 30, ("farofa",)),
    Food("Farinha de mandioca", 365, 20, ("farinha de mandioca", "farinha")),
    Food("Tomate", 15, 30, ("tomate",)),
    Food("Alface", 11, 30, ("alface",)),
    Food("Salada verde", 15, 80, ("salada verde", "salada", "folhas")),
    Food("Pepino", 10, 40, ("pepino",)),
    Food("Cenoura", 34, 40, ("cenoura",)),
    Food("Beterraba", 32, 40, ("beterraba",)),
    Food("Brócolis", 25, 80, ("brocolis",)),
    Food("Couve refogada", 90, 50, ("couve",)),
    Food("Abóbora cozida", 48, 100, ("abobora", "jerimum")),
    Food("Milho verde", 98, 40, ("milho",)),
    Food("Banana prata", 98, 100, ("banana prata", "banana")),
    Food("Banana-da-terra", 128, 120, ("banana da terra", "banana-da-terra", "pacova")),
    Food("Maçã", 56, 130, ("maca",)),
    Food("Laranja", 37, 150, ("laranja",)),
    Food("Mamão", 45, 150, ("mamao",)),
    Food("Manga", 64, 150, ("manga",)),
    Food("Melancia", 33, 200, ("melancia",)),
    Food("Abacaxi", 48, 120, ("abacaxi",)),
    Food("Morango", 30, 100, ("morango", "morangos")),
    Food("Uva", 53, 100, ("uva", "uvas")),
    Food("Abacate", 96, 120, ("abacate",)),
    Food("Açaí com guaraná", 110, 300, ("acai",)),
    Food("Pão francês", 300, 50, ("pao frances", "pao de sal", "pao")),
    Food("Pão integral", 253, 50, ("pao integral", "pao de forma")),
    Food("Pão de queijo", 363, 50, ("pao de queijo",)),
    Food("Tapioca", 240, 100, ("tapioca", "beiju")),  # ~
    Food("Cuscuz de milho", 113, 150, ("cuscuz",)),
    Food("Aveia", 394, 30, ("aveia",)),
    Food("Granola", 420, 40, ("granola",)),  # ~
    Food("Iogurte natural", 51, 170, ("iogurte natural", "iogurte")),
    Food("Leite integral", 61, 200, ("leite",)),  # ~
    Food("Vitamina de banana", 105, 300, ("vitamina de banana", "vitamina")),  # ~
    Food("Whey protein", 390, 30, ("whey", "proteina em po")),  # ~
    Food("Queijo minas", 264, 30, ("queijo minas", "queijo branco", "queijo coalho")),
    Food("Queijo muçarela", 330, 30, ("mucarela", "mussarela", "queijo")),
    Food("Presunto", 94, 30, ("presunto",)),
    Food("Manteiga", 726, 10, ("manteiga",)),
    Food("Requeijão", 257, 30, ("requeijao",)),  # ~
    Food("Pasta de amendoim", 590, 20, ("pasta de amendoim",)),  # ~
    Food("Amendoim", 606, 30, ("amendoim",)),
    Food("Castanha-do-pará", 643, 15, ("castanha do para", "castanha")),
    Food("Azeite de oliva", 884, 8, ("azeite",)),
    Food("Pizza", 270, 250, ("pizza",)),  # ~
    Food("Coxinha", 283, 100, ("coxinha",)),
    Food("Pastel frito", 388, 100, ("pastel",)),
    Food("Bolo", 330, 80, ("bolo",)),
    Food("Biscoito", 440, 40, ("biscoito", "bolacha")),
    Food("Chocolate ao leite", 540, 30, ("chocolate",)),
    Food("Açúcar", 387, 10, ("acucar",)),
    Food("Café", 9, 100, ("cafe",)),
    Food("Suco de laranja", 36, 250, ("suco de laranja", "suco")),
    Food("Refrigerante", 39, 350, ("refrigerante", "coca", "guarana")),
    Food("Cerveja", 41, 350, ("cerveja",)),
)  # fmt: skip
