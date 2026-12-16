from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import Statuses


DEFAULT_STATUS = "Запланировано"


STATUSES = [
    {"name": DEFAULT_STATUS},
    {"name": "В работе"},
    {"name": "Выполнено"},
]


async def seed_styles(session: AsyncSession) -> None:
    stmt = select(Statuses).limit(1)
    result = await session.execute(stmt)

    if result.scalar_one_or_none() is not None:
        return

    for item in STATUSES:
        session.add(Statuses(name=item["name"]))

    await session.commit()
