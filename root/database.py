from datetime import datetime, date
from enum import unique

from sqlalchemy import ForeignKey, Index, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Categories(Base):
    """Таблица категорий"""

    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)
    description: Mapped[str | None] = mapped_column(nullable=True)


class Statuses(Base):
    """Таблица статусов"""

    __tablename__ = "statuses"

    name: Mapped[str] = mapped_column(primary_key=True)


class Tasks(Base):
    """Таблица задач"""

    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    description: Mapped[str | None] = mapped_column(nullable=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id"))
    status: Mapped[str] = mapped_column(ForeignKey("statuses.name"))
    created_at: Mapped[datetime]
    deadline: Mapped[date | None] = mapped_column(nullable=True)
