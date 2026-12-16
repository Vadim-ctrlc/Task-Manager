from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    database_url: str = Field(
        default="sqlite+aiosqlite:///tasks.db", validation_alias="DATABASE_URL"
    )
    reply_service_url: str = Field(validation_alias="REPLY_SERVICE_URL")
    allowed_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()  # type: ignore
