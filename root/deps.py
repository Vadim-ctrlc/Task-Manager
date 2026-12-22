"""Модуль зависимостей FastAPI для основного сервиса.

Содержит функции-зависимости для получения HTTP-клиента сервиса отчётов
и создания асинхронных сессий базы данных. Зависимости используют
объекты, сохранённые в состоянии приложения FastAPI.
"""

from typing import AsyncGenerator
from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from client import ReplyClient


def get_reply_client(request: Request) -> ReplyClient:
    """Получить HTTP-клиент сервиса отчётов.

    Args:
        request (Request): Объект текущего HTTP-запроса,
            содержащий доступ к приложению FastAPI.

    Returns:
        ReplyClient: Экземпляр HTTP-клиента для взаимодействия
            с сервисом отчётов.
    """
    return request.app.state.reply_client


async def get_session(request: Request) -> AsyncGenerator[AsyncSession, None]:
    """Получить асинхронную сессию базы данных.

    Args:
        request (Request): Объект текущего HTTP-запроса,
            содержащий доступ к приложению FastAPI и фабрике сессий.

    Returns:
        AsyncGenerator[AsyncSession, None]: Асинхронный генератор,
            предоставляющий сессию SQLAlchemy для взаимодействия
            с базой данных.
    """
    factory = request.app.state.session_factory
    async with factory() as session:
        yield session
