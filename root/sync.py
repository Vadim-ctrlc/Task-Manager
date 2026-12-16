import asyncio

import httpx
from sqlalchemy.ext.asyncio import async_sessionmaker, AsyncSession

from client import ReplyClient
from repository import Repository

sync_event = asyncio.Event()


def request_sync() -> None:
    """Запросить синхронизацию задач."""
    sync_event.set()


async def sync_tasks(
    session_factory: async_sessionmaker[AsyncSession],
    reply_client: ReplyClient,
) -> None:
    """Отправить актуальный снимок задач в сервис отчётов."""
    async with session_factory() as session:
        repo = Repository(session)
        tasks = await repo.get_tasks()

    await reply_client.sync_tasks(tasks)


async def sync_worker(
    session_factory: async_sessionmaker[AsyncSession],
    reply_client: ReplyClient,
) -> None:
    """Фоновая синхронизация с периодическими повторами."""
    while True:
        try:
            await asyncio.wait_for(sync_event.wait(), timeout=5)
        except asyncio.TimeoutError:
            pass

        sync_event.clear()

        try:
            await sync_tasks(session_factory, reply_client)
        except (httpx.HTTPError, Exception):
            pass
