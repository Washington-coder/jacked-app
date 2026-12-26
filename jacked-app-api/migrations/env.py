from logging.config import fileConfig

from alembic import context

import app.models  # noqa: F401  (registra as tabelas)
from app.core.config import get_settings
from app.core.db import Base, build_engine

if context.config.config_file_name:
    fileConfig(context.config.config_file_name, disable_existing_loggers=False)


def render_item(kind: str, value: object, _: object) -> str | bool:
    """Grava o tipo de data como o do SQLAlchemy, para a migração não depender do app."""
    if kind == "type" and type(value).__name__ == "UtcDateTime":
        return "sa.DateTime(timezone=True)"
    return False


def run() -> None:
    url = context.config.attributes.get("url") or get_settings().database_url
    with build_engine(url).connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=Base.metadata,
            render_item=render_item,
            render_as_batch=connection.dialect.name == "sqlite",
        )
        with context.begin_transaction():
            context.run_migrations()


run()
