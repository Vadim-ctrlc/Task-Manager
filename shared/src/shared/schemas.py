"""Модуль общих Pydantic-схем для обоих сервисов.

Содержит модели данных для передачи информации о задачах
и формирования отчётов о количестве задач по статусам.
"""

from pydantic import BaseModel, ConfigDict
from datetime import datetime, date


class TaskGet(BaseModel):
    """Схема получения и передачи данных задачи.

    Attributes:
        model_config (ConfigDict): Конфигурация Pydantic,
            разрешающая получение данных из атрибутов объектов.
        id (int): Уникальный идентификатор задачи.
        name (str): Название задачи.
        description (str | None): Описание задачи, если оно задано.
        category_id (int): Идентификатор категории, к которой относится задача.
        status (str): Название текущего статуса задачи.
        created_at (datetime): Дата и время создания задачи.
        deadline (date | None): Дата выполнения задачи, если она указана.
    """

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None = None
    category_id: int
    status: str
    created_at: datetime
    deadline: date | None = None


class ReplyGet(BaseModel):
    """Схема отчёта о количестве задач по статусам.

    Attributes:
        model_config (ConfigDict): Конфигурация Pydantic,
            разрешающая получение данных из атрибутов объектов.
        status_name (str): Название статуса, по которому сформирован отчёт.
        amount (int): Количество задач с указанным статусом.
    """

    model_config = ConfigDict(from_attributes=True)

    status_name: str
    amount: int
