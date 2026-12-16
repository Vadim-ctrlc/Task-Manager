from pydantic import BaseModel, ConfigDict
from datetime import datetime, date


class TaskGet(BaseModel):
    """Схема получения и передачи данных задачи."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None = None
    category_id: int
    status: str
    created_at: datetime
    deadline: date | None = None


class ReplyGet(BaseModel):
    """Схема отчёта о количестве задач по статусам."""

    model_config = ConfigDict(from_attributes=True)

    status_name: str
    amount: int
