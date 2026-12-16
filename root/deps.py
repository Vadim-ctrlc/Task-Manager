from typing import AsyncGenerator
from fastapi import Request
from sqlalchemy.ext.asyncio import AsyncSession

from client import ReplyClient


def get_reply_client(request: Request) -> ReplyClient:
    return request.app.state.reply_client


async def get_session(request: Request) -> AsyncGenerator[AsyncSession, None]:
    factory = request.app.state.session_factory
    async with factory() as session:
        yield session
