from functools import lru_cache
from typing import Literal, Self

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEV_SECRET = "somente-para-desenvolvimento-troque-em-producao"  # noqa: S105


class Settings(BaseSettings):
    """Configuração lida de variáveis de ambiente (ou do arquivo .env)."""

    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True, extra="ignore")

    environment: Literal["development", "test", "production"] = "development"
    database_url: str = "sqlite:///./jacked.db"
    cors_origins: list[str] = ["http://localhost:5173"]

    jwt_secret: SecretStr = SecretStr(DEV_SECRET)
    access_token_minutes: int = 15
    refresh_token_days: int = 30

    default_timezone: str = "America/Sao_Paulo"

    # Sem chave, as calorias saem da tabela local (TACO).
    anthropic_api_key: SecretStr | None = None
    anthropic_model: str = "claude-opus-5-6"

    # Reservado para o login com o Google.
    google_client_id: str | None = None

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @model_validator(mode="after")
    def _require_secret_in_production(self) -> Self:
        secret = self.jwt_secret.get_secret_value()
        if self.is_production and (secret == DEV_SECRET or len(secret) < 32):
            raise ValueError("Defina JWT_SECRET com pelo menos 32 caracteres em produção")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
