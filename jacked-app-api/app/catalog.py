"""Catálogo fixo de exercícios e cardios. Fica no código porque muda junto com o app."""

from dataclasses import dataclass
from typing import Literal

Group = Literal[
    "peito",
    "costas",
    "ombros",
    "biceps",
    "triceps",
    "antebraco",
    "quadriceps",
    "posterior",
    "gluteos",
    "panturrilhas",
    "abdomen",
]

GROUP_NAMES: dict[str, str] = {
    "peito": "Peito",
    "costas": "Costas",
    "ombros": "Ombros",
    "biceps": "Bíceps",
    "triceps": "Tríceps",
    "antebraco": "Antebraço",
    "quadriceps": "Quadríceps",
    "posterior": "Posterior",
    "gluteos": "Glúteos",
    "panturrilhas": "Panturrilhas",
    "abdomen": "Abdômen",
}


@dataclass(frozen=True, slots=True)
class Exercise:
    slug: str
    name: str
    group: Group
    tip: str
    start_kg: float
    """Carga sugerida para quem nunca registrou o exercício. 0 = peso do corpo."""
    also: tuple[Group, ...] = ()
    is_bar: bool = False
    compound: bool = False
    has_gif: bool = False

    @property
    def groups(self) -> tuple[Group, ...]:
        return (self.group, *self.also)

    @property
    def increment(self) -> float:
        return 5 if self.start_kg >= 40 and not self.is_bar else 2.5


def _ex(
    slug: str,
    name: str,
    group: Group,
    start_kg: float,
    tip: str,
    also: tuple[Group, ...] = (),
    flags: str = "",
) -> Exercise:
    """flags: b = usa barra, c = composto, g = tem GIF."""
    return Exercise(
        slug, name, group, tip, start_kg, also, "b" in flags, "c" in flags, "g" in flags
    )


_ALL: tuple[Exercise, ...] = (
    _ex("supino-reto", "Supino reto", "peito", 30, "Desça a barra até o peito e empurre até esticar os braços.", ("triceps",), "bcg"),
    _ex("supino-inclinado", "Supino inclinado", "peito", 25, "Com o banco inclinado, desça a barra até a parte alta do peito.", ("ombros",), "bcg"),
    _ex("crucifixo", "Crucifixo", "peito", 8, "Abra os braços com os cotovelos levemente dobrados e feche devagar.", (), "g"),
    _ex("crossover", "Crossover", "peito", 10, "Puxe os cabos até as mãos se encontrarem na frente do peito.", (), "g"),
    _ex("flexao-de-braco", "Flexão de braço", "peito", 0, "Mantenha o corpo reto do ombro ao calcanhar.", ("triceps",), "cg"),
    _ex("puxada-na-frente", "Puxada na frente", "costas", 35, "Puxe a barra até perto do peito, levando os cotovelos para baixo.", ("biceps",), "cg"),
    _ex("remada-curvada", "Remada curvada", "costas", 30, "Com o tronco inclinado, puxe a barra em direção à barriga.", ("biceps",), "bcg"),
    _ex("remada-baixa", "Remada baixa", "costas", 35, "Puxe o cabo até a barriga com as costas retas.", ("biceps",), "cg"),
    _ex("barra-fixa", "Barra fixa", "costas", 0, "Suba até o queixo passar da barra e desça com controle.", ("biceps",), "cg"),
    _ex("levantamento-terra", "Levantamento terra", "costas", 40, "Suba com as costas retas e a barra perto da perna.", ("posterior", "gluteos"), "bcg"),
    _ex("desenvolvimento", "Desenvolvimento", "ombros", 20, "Empurre a barra para cima da cabeça sem arquear as costas.", ("triceps",), "bcg"),
    _ex("elevacao-lateral", "Elevação lateral", "ombros", 5, "Suba os braços até a altura dos ombros.", (), "g"),
    _ex("elevacao-frontal", "Elevação frontal", "ombros", 5, "Suba os braços à frente até a altura dos ombros.", (), "g"),
    _ex("crucifixo-inverso", "Crucifixo inverso", "ombros", 5, "Com o tronco inclinado, abra os braços para os lados.", (), "g"),
    _ex("encolhimento", "Encolhimento", "ombros", 14, "Suba os ombros em direção às orelhas e segure um instante.", (), "g"),
    _ex("rosca-direta", "Rosca direta", "biceps", 20, "Suba a barra com os cotovelos parados ao lado do corpo.", (), "bg"),
    _ex("rosca-alternada", "Rosca alternada", "biceps", 8, "Suba um braço de cada vez, girando a palma para cima.", (), "g"),
    _ex("rosca-martelo", "Rosca martelo", "biceps", 8, "Suba os halteres com as palmas viradas uma para a outra.", ("antebraco",), "g"),
    _ex("rosca-scott", "Rosca Scott", "biceps", 15, "Apoie os braços no banco e suba sem tirar os cotovelos.", (), "g"),
    _ex("rosca-concentrada", "Rosca concentrada", "biceps", 8, "Sentado, apoie o cotovelo na coxa e suba o halter.", (), "g"),
    _ex("triceps-na-corda", "Tríceps na corda", "triceps", 15, "Estique os braços para baixo com os cotovelos parados.", (), "g"),
    _ex("triceps-testa", "Tríceps testa", "triceps", 20, "Deitado, dobre só os cotovelos e leve a barra perto da testa.", (), "bg"),
    _ex("triceps-frances", "Tríceps francês", "triceps", 8, "Leve o halter atrás da cabeça e estique os braços.", (), "g"),
    _ex("mergulho", "Mergulho", "triceps", 0, "Desça até o cotovelo chegar perto de 90 graus.", ("peito",), "cg"),
    _ex("supino-fechado", "Supino fechado", "triceps", 25, "Segure a barra na largura dos ombros e desça até o peito.", ("peito",), "bcg"),
    _ex("rosca-punho", "Rosca punho", "antebraco", 8, "Apoie os antebraços nas coxas, palmas para cima, e suba os halteres só com os punhos.", (), "g"),
    _ex("rosca-punho-inversa", "Rosca punho inversa", "antebraco", 5, "Apoie os antebraços nas coxas, palmas para baixo, e suba os halteres só com os punhos.", (), "g"),
    _ex("rosca-inversa", "Rosca inversa", "antebraco", 10, "Segure a barra com as palmas para baixo e suba sem mexer os cotovelos.", ("biceps",), "g"),
    _ex("agachamento-livre", "Agachamento livre", "quadriceps", 40, "Desça com as costas firmes até a coxa ficar paralela ao chão.", ("gluteos",), "bcg"),
    _ex("leg-press", "Leg press", "quadriceps", 80, "Desça até perto de 90 graus e empurre sem travar os joelhos.", ("gluteos",), "cg"),
    _ex("cadeira-extensora", "Cadeira extensora", "quadriceps", 30, "Estique as pernas, segure um instante e volte devagar.", (), "g"),
    _ex("hack-machine", "Hack machine", "quadriceps", 40, "Desça com as costas apoiadas até perto de 90 graus.", ("gluteos",), "cg"),
    _ex("afundo", "Afundo", "quadriceps", 8, "Dê um passo à frente e desça o joelho de trás perto do chão.", ("gluteos",), "cg"),
    _ex("mesa-flexora", "Mesa flexora", "posterior", 25, "Puxe o calcanhar em direção ao glúteo sem tirar o quadril do banco.", (), "g"),
    _ex("stiff", "Stiff", "posterior", 30, "Leve o quadril para trás com as costas retas e a barra perto da perna.", ("gluteos",), "bcg"),
    _ex("cadeira-flexora", "Cadeira flexora", "posterior", 25, "Dobre os joelhos puxando o apoio para baixo e volte devagar.", (), "g"),
    _ex("bom-dia", "Bom dia", "posterior", 20, "Com a barra nas costas, incline o tronco com as costas retas.", ("gluteos",), "bcg"),
    _ex("flexora-em-pe", "Flexora em pé", "posterior", 10, "Dobre um joelho de cada vez, sem mexer o quadril.", (), "g"),
    _ex("elevacao-pelvica", "Elevação pélvica", "gluteos", 40, "Suba o quadril até alinhar com o tronco e aperte os glúteos.", ("posterior",), "bcg"),
    _ex("gluteo-na-polia", "Glúteo na polia", "gluteos", 10, "Leve a perna para trás sem arquear as costas.", (), "g"),
    _ex("cadeira-abdutora", "Cadeira abdutora", "gluteos", 30, "Abra as pernas, segure um instante e volte devagar.", (), "g"),
    _ex("agachamento-bulgaro", "Agachamento búlgaro", "gluteos", 8, "Com um pé no banco atrás, desça com a perna da frente.", ("quadriceps",), "cg"),
    _ex("passada", "Passada", "gluteos", 8, "Caminhe dando passos longos e descendo o joelho de trás.", ("quadriceps",), "cg"),
    _ex("panturrilha-em-pe", "Panturrilha em pé", "panturrilhas", 40, "Suba na ponta dos pés e desça o calcanhar abaixo do degrau.", (), "g"),
    _ex("panturrilha-sentado", "Panturrilha sentado", "panturrilhas", 20, "Suba os calcanhares o máximo que conseguir e desça devagar.", (), "g"),
    _ex("panturrilha-no-leg-press", "Panturrilha no leg press", "panturrilhas", 60, "Empurre a plataforma só com a ponta dos pés.", (), "g"),
    _ex("abdominal-supra", "Abdominal supra", "abdomen", 0, "Suba o tronco sem puxar o pescoço.", (), "g"),
    _ex("prancha", "Prancha", "abdomen", 0, "Segure o corpo reto. Conte cada repetição como um segundo.", (), "g"),
    _ex("elevacao-de-pernas", "Elevação de pernas", "abdomen", 0, "Suba as pernas juntas e desça sem encostar no chão.", (), "g"),
    _ex("abdominal-na-polia", "Abdominal na polia", "abdomen", 20, "Ajoelhado, leve os cotovelos em direção às coxas.", (), "g"),
    _ex("bicicleta-no-solo", "Bicicleta no solo", "abdomen", 0, "Leve o cotovelo ao joelho contrário, alternando os lados.", (), "g"),
)  # fmt: skip

EXERCISES: dict[str, Exercise] = {exercise.slug: exercise for exercise in _ALL}

CARDIOS: dict[str, str] = {
    "corrida-na-esteira": "Corrida na esteira",
    "caminhada": "Caminhada",
    "bicicleta": "Bicicleta",
    "escada": "Escada",
    "eliptico": "Elíptico",
    "pular-corda": "Pular corda",
    "remo": "Remo",
    "natacao": "Natação",
}


def exercises_of(group: str) -> list[Exercise]:
    return [exercise for exercise in _ALL if exercise.group == group]
