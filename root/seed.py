"""Модуль заполнения базы данных записями по умолчанию.

Содержит константы с доступными статусами задач и асинхронную функцию
для первоначального добавления этих статусов в базу данных.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import Statuses


DEFAULT_STATUS = "Запланировано"
"""Статус, назначаемый задаче при её создании по умолчанию.

Тип: str.
"""


STATUSES = [
    {"name": DEFAULT_STATUS},
    {"name": "В работе"},
    {"name": "Выполнено"},
]
"""Список доступных статусов задач.

Каждый элемент представляет собой словарь с названием статуса.

Тип: list[dict[str, str]].
"""


async def seed_styles(session: AsyncSession) -> None:
    """Заполнить таблицу статусов данными по умолчанию.

    Args:
        session (AsyncSession): Асинхронная сессия SQLAlchemy,
            используемая для проверки и добавления записей в базу данных.

    Returns:
        None: Функция ничего не возвращает.
    """
    stmt = select(Statuses).limit(1)
    result = await session.execute(stmt)

    if result.scalar_one_or_none() is not None:
        return

    for item in STATUSES:
        session.add(Statuses(name=item["name"]))

    await session.commit()
