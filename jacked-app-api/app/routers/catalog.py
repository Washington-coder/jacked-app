from fastapi import APIRouter, Depends

from app.catalog import CARDIOS, EXERCISES, GROUP_NAMES
from app.core.deps import get_current_user
from app.schemas.catalog import CardioOut, CatalogOut, ExerciseOut, GroupOut

router = APIRouter(tags=["Catálogo"], dependencies=[Depends(get_current_user)])

_CATALOG = CatalogOut(
    groups=[GroupOut(slug=slug, name=name) for slug, name in GROUP_NAMES.items()],
    exercises=[
        ExerciseOut(
            slug=exercise.slug,
            name=exercise.name,
            group=exercise.group,
            groups=list(exercise.groups),
            tip=exercise.tip,
            is_bar=exercise.is_bar,
            has_gif=exercise.has_gif,
            increment=exercise.increment,
        )
        for exercise in EXERCISES.values()
    ],
    cardios=[CardioOut(slug=slug, name=name) for slug, name in CARDIOS.items()],
)


@router.get("/catalog")
def catalog() -> CatalogOut:
    return _CATALOG
