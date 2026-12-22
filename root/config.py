"""Модуль конфигурации основного сервиса.

Содержит класс Settings для загрузки и хранения настроек приложения.
Параметры конфигурации могут задаваться через переменные окружения
или файл .env.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    """Настройки конфигурации основного сервиса менеджера задач.

    Attributes:
        database_url (str): URL подключения к базе данных.
            По умолчанию используется SQLite с асинхронным драйвером
            aiosqlite. Значение может быть переопределено переменной
            окружения DATABASE_URL.

        reply_service_url (str): URL сервиса отчётов, используемый
            для взаимодействия между микросервисами.
            Значение загружается из переменной окружения
            REPLY_SERVICE_URL.

        allowed_origins (list[str]): Список разрешённых источников
            для выполнения междоменных запросов (CORS).
            По умолчанию разрешены локальные адреса frontend-приложения.

        model_config (SettingsConfigDict): Конфигурация загрузки настроек.
            Указывает файл .env в качестве источника дополнительных
            параметров и разрешает игнорирование неизвестных настроек.
    """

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
