from fastapi import APIRouter

from shared.schemas import ReplyGet, TaskGet


router = APIRouter()

# Локальная копия задач основного сервиса для формирования отчётов.
tasks: list[TaskGet] = []


@router.get("/tasks/reply")
def get_reply() -> list[ReplyGet]:
    """Сформировать отчёт о количестве задач по статусам.

    Returns:
        list[ReplyGet]: Количество задач в каждом статусе.
    """
    counter = {}

    for item in tasks:
        counter[item.status] = counter.get(item.status, 0) + 1

    return [
        ReplyGet(status_name=s_name, amount=total) for s_name, total in counter.items()
    ]


@router.post("/tasks/sync")
def sync_tasks(data: list[TaskGet]) -> None:
    """Обновить снимок задач данными основного сервиса.

    Args:
        data (list[TaskGet]): Список задач для синхронизации.

    Returns:
        None
    """
    global tasks
    tasks = data
