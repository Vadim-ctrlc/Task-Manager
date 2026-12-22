"""Модуль содержит декларативные модели SQLAlchemy для базы данных менеджера задач.

Определяет таблицы категорий, статусов и задач, а также связи между ними.
"""

from datetime import datetime, date

from sqlalchemy import ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Базовый класс для всех моделей базы данных."""

    pass


class Categories(Base):
    """Модель категорий задач.

    Attributes:
        id (int): Уникальный идентификатор категории. Первичный ключ.
        name (str): Название категории. Должно быть уникальным.
        description (str | None): Описание категории. Может отсутствовать.
    """

    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    description: Mapped[str | None] = mapped_column(nullable=True)


class Statuses(Base):
    """Модель статусов задач.

    Attributes:
        name (str): Название статуса. Первичный ключ таблицы.
            Используется в качестве внешнего ключа в таблице tasks.
    """

    __tablename__ = "statuses"

    name: Mapped[str] = mapped_column(primary_key=True)


class Tasks(Base):
    """Модель задач.

    Attributes:
        id (int): Уникальный идентификатор задачи. Первичный ключ.
        name (str): Название задачи.
        description (str | None): Подробное описание задачи.
            Может отсутствовать.
        category_id (int): Идентификатор категории, к которой относится
            задача. Внешний ключ таблицы categories.
        status (str): Статус задачи. Внешний ключ таблицы statuses.
        created_at (datetime): Дата и время создания задачи.
        deadline (date | None): Срок выполнения задачи.
            Может отсутствовать.
    """

    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str | None] = mapped_column(nullable=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id"))
    status: Mapped[str] = mapped_column(ForeignKey("statuses.name"))
    created_at: Mapped[datetime]
    deadline: Mapped[date | None] = mapped_column(nullable=True)
