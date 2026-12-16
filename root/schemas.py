from datetime import date
from pydantic import BaseModel, Field, ConfigDict


class TaskCreate(BaseModel):
    """Схема создания задачи."""

    name: str = Field(min_length=1, max_length=64)
    description: str | None = None
    category_id: int = Field(gt=0)
    deadline: date | None = None


class TaskUpdate(BaseModel):
    """Схема частичного обновления задачи."""

    name: str | None = Field(default=None, min_length=1, max_length=64)
    description: str | None = None
    category_id: int | None = Field(default=None, gt=0)
    status: str | None = Field(default=None, min_length=1, max_length=32)
    deadline: date | None = None


class CategoryCreate(BaseModel):
    """Схема создания категории."""

    name: str = Field(min_length=1, max_length=64)
    description: str | None = None


class CategoryUpdate(BaseModel):
    """Схема частичного обновления категории."""

    name: str | None = Field(default=None, min_length=1, max_length=64)
    description: str | None = None


class CategoryGet(BaseModel):
    """Схема получения категории."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None = None


class StatusGet(BaseModel):
    """Схема получения статуса."""

    model_config = ConfigDict(from_attributes=True)

    name: str
