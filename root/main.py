from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import httpx
import asyncio
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.ext.asyncio.session import async_sessionmaker

from client import ReplyClient
from errors import register_exception_handler
from router import router as app_router
from config import settings
from database import Base


from sync import sync_event, sync_worker
from seed import seed_styles


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Создать подключение к БД
    engine = create_async_engine(settings.database_url, echo=False)
    app.state.engine = engine

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Создать фабрику сессий
    app.state.session_factory = async_sessionmaker(
        engine,
        expire_on_commit=False,
    )

    # Заполнить таблицу статусов начальными значениями
    async with app.state.session_factory() as session:
        await seed_styles(session)

    # Создать клиент сервиса reply
    reply_http_client = httpx.AsyncClient(
        base_url=settings.reply_service_url,
        timeout=5,
    )
    reply_client = ReplyClient(reply_http_client)
    app.state.reply_client = reply_client

    sync_event.set()
    worker = asyncio.create_task(sync_worker(app.state.session_factory, reply_client))

    try:
        yield
    finally:
        worker.cancel()
        try:
            await worker
        except asyncio.CancelledError:
            pass

        await reply_http_client.aclose()
        await engine.dispose()


app = FastAPI(lifespan=lifespan)

app.include_router(app_router)

register_exception_handler(app)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def main():
    pass


if __name__ == "__main__":
    main()
