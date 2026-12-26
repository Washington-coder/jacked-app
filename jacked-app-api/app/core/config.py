import os
from functools import lru_cache
from typing import Literal, Self

from pydantic import SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEV_SECRET = "somente-para-desenvolvimento-troque-em-producao"  # noqa: S105


class Settings(BaseSettings):
    """Configuração lida de variáveis de ambiente (ou do arquivo .env)."""

    model_config = SettingsConfigDict(
        # Os testes usam ENV_FILE vazio para não ler o .env de quem desenvolve.
        env_file=os.getenv("ENV_FILE", ".env"),
        env_ignore_empty=True,
        extra="ignore",
    )

    environment: Literal["development", "test", "production"] = "development"
    database_url: str = "sqlite:///./jacked.db"
    cors_origins: list[str] = ["http://localhost:5173"]

    jwt_secret: SecretStr = SecretStr(DEV_SECRET)
    access_token_minutes: int = 15
    refresh_token_days: int = 30

    default_timezone: str = "America/Sao_Paulo"

    # Sem chave, as calorias saem da tabela local (TACO).
    openrouter_api_key: SecretStr | None = None
    # Só modelos gratuitos. O último escolhe qualquer um que esteja disponível.
    openrouter_models: list[str] = [
        "z-ai/glm-5.3:free",
        "particle-ai/particle-1:free",
        "openrouter/free",
    ]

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
