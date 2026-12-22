"""Модуль Pydantic-схем для задач, категорий и статусов.

Содержит модели данных для создания, частичного обновления и получения
задач и категорий, а также для получения статусов. Схемы определяют
типы полей и ограничения входных данных, используемые при обработке
запросов и формировании ответов API.
"""

from datetime import date
from pydantic import BaseModel, Field, ConfigDict


class TaskCreate(BaseModel):
    """Схема входных данных для создания задачи.

    Attributes:
        name (str): Название задачи. Длина — от 1 до 64 символов.
        description (str | None): Необязательное описание задачи.
        category_id (int): Идентификатор категории. Должен быть больше нуля.
        deadline (date | None): Необязательная дата выполнения задачи.
    """

    name: str = Field(min_length=1, max_length=64)
    description: str | None = None
    category_id: int = Field(gt=0)
    deadline: date | None = None


class TaskUpdate(BaseModel):
    """Схема входных данных для частичного обновления задачи.

    Attributes:
        name (str | None): Новое название задачи. При указании длина
            должна составлять от 1 до 64 символов.
        description (str | None): Новое описание задачи.
        category_id (int | None): Новый идентификатор категории.
            При указании должен быть больше нуля.
        status (str | None): Новое название статуса. При указании длина
            должна составлять от 1 до 32 символов.
        deadline (date | None): Новая дата выполнения задачи.
    """

    name: str | None = Field(default=None, min_length=1, max_length=64)
    description: str | None = None
    category_id: int | None = Field(default=None, gt=0)
    status: str | None = Field(default=None, min_length=1, max_length=32)
    deadline: date | None = None


class CategoryCreate(BaseModel):
    """Схема входных данных для создания категории.

    Attributes:
        name (str): Название категории. Длина — от 1 до 64 символов.
        description (str | None): Необязательное описание категории.
    """

    name: str = Field(min_length=1, max_length=64)
    description: str | None = None


class CategoryUpdate(BaseModel):
    """Схема входных данных для частичного обновления категории.

    Attributes:
        name (str | None): Новое название категории. При указании длина
            должна составлять от 1 до 64 символов.
        description (str | None): Новое описание категории.
    """

    name: str | None = Field(default=None, min_length=1, max_length=64)
    description: str | None = None


class CategoryGet(BaseModel):
    """Схема представления категории в ответе API.

    Attributes:
        model_config (ConfigDict): Конфигурация Pydantic,
            разрешающая получение данных из атрибутов объектов.
        id (int): Уникальный идентификатор категории.
        name (str): Название категории.
        description (str | None): Описание категории, если оно задано.
    """

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None = None


class StatusGet(BaseModel):
    """Схема представления статуса в ответе API.

    Attributes:
        model_config (ConfigDict): Конфигурация Pydantic,
            разрешающая получение данных из атрибутов объектов.
        name (str): Название статуса.
    """

    model_config = ConfigDict(from_attributes=True)

    name: str
