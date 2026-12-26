from datetime import date
from pathlib import Path
from zoneinfo import ZoneInfo

from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import Base, build_engine
from app.models import User
from app.seed_demo import EMAIL, PASSWORD, seed
from tests.conftest import Clock

ROOT = Path(__file__).parent.parent


def test_migrations_match_the_models(tmp_path: Path) -> None:
    url = f"sqlite:///{tmp_path}/test.db"
    config = Config(ROOT / "alembic.ini")
    config.attributes["url"] = url

    command.upgrade(config, "head")

    with build_engine(url).connect() as connection:
        assert compare_metadata(MigrationContext.configure(connection), Base.metadata) == []
    command.downgrade(config, "base")


def test_demo_account(client: TestClient, clock: Clock, db: Session) -> None:
    clock.today = date(2026, 12, 17)
    seed(db, clock.today, ZoneInfo("America/Manaus"))
    login = client.post("/api/auth/login", json={"email": EMAIL, "password": PASSWORD})
    client.headers["Authorization"] = f"Bearer {login.json()['access_token']}"

    dashboard = client.get("/api/dashboard").json()
    progress = client.get("/api/progress", params={"period": "2y"}).json()

    assert dashboard["streak"]["current"] > 5
    assert dashboard["commitment"]["percent"] > 50
    assert all(group["change_percent"] > 0 for group in progress["groups"])


def test_demo_can_be_created_again(db: Session, clock: Clock) -> None:
    for _ in range(2):
        seed(db, clock.today, ZoneInfo("America/Manaus"))

    assert len(db.scalars(select(User)).all()) == 1
