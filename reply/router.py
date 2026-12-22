from fastapi import APIRouter

from shared.schemas import ReplyGet, TaskGet


router = APIRouter()


@router.post("/tasks/reply")
def get_reply(tasks: list[TaskGet]) -> list[ReplyGet]:
    """Сформировать отчёт о количестве задач по статусам.

    Args:
        tasks (list[TaskGet]): Актуальный массив задач.

    Returns:
        list[ReplyGet]: Количество задач в каждом статусе.
    """
    counter = {}

    for item in tasks:
        counter[item.status] = counter.get(item.status, 0) + 1

    return [
        ReplyGet(status_name=s_name, amount=total) for s_name, total in counter.items()
    ]
