from typing import Annotated

from fastapi import APIRouter, Depends, Path, status
from shared.schemas import ReplyGet, TaskGet
from sqlalchemy.ext.asyncio import AsyncSession

from client import ReplyClient
from sync import request_sync
from deps import get_reply_client, get_session
from repository import Repository
from schemas import (
    CategoryCreate,
    CategoryGet,
    CategoryUpdate,
    StatusGet,
    TaskCreate,
    TaskUpdate,
)


router = APIRouter()

SessionDep = Annotated[AsyncSession, Depends(get_session)]
ReplyClientDep = Annotated[ReplyClient, Depends(get_reply_client)]


@router.get("/tasks")
async def get_tasks(session: SessionDep) -> list[TaskGet]:
    """Получить список всех задач.

    Args:
        session: Асинхронная сессия базы данных.

    Returns:
        Список задач.
    """
    repo = Repository(session)
    return await repo.get_tasks()


@router.get("/tasks/reply")
async def get_reply(reply_client: ReplyClientDep) -> list[ReplyGet]:
    """Получить отчёт с количеством задач по статусам.

    Args:
        reply_client: Клиент сервиса отчётов.

    Returns:
        Список статусов с количеством задач для каждого.
    """
    return await reply_client.get_reply()


@router.get("/categories")
async def get_categories(session: SessionDep) -> list[CategoryGet]:
    """Получить список всех категорий.

    Args:
        session: Асинхронная сессия базы данных.

    Returns:
        Список категорий.
    """
    repo = Repository(session)
    return await repo.get_categories()


@router.get("/statuses")
async def get_statuses(session: SessionDep) -> list[StatusGet]:
    """Получить список доступных статусов.

    Args:
        session: Асинхронная сессия базы данных.

    Returns:
        Список статусов.
    """
    repo = Repository(session)
    return await repo.get_statuses()


@router.post("/tasks/create")
async def create_task(task: TaskCreate, session: SessionDep) -> int:
    """Создать задачу и запросить обновление отчёта.

    Args:
        task: Данные для создания задачи.
        session: Асинхронная сессия базы данных.

    Returns:
        ID созданной задачи.
    """
    repo = Repository(session)
    new_task_id = await repo.create_task(task)
    request_sync()
    return new_task_id


@router.post("/categories/create")
async def create_category(category: CategoryCreate, session: SessionDep) -> int:
    """Создать новую категорию.

    Args:
        category: Данные для создания категории.
        session: Асинхронная сессия базы данных.

    Returns:
        ID созданной категории.
    """
    repo = Repository(session)
    return await repo.create_category(category)


@router.patch("/tasks/update/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def update_task(
    task_id: Annotated[int, Path(gt=0)],
    data: TaskUpdate,
    session: SessionDep,
) -> None:
    """Обновить задачу и запросить обновление отчёта.

    Args:
        task_id: ID задачи для обновления.
        data: Новые данные задачи.
        session: Асинхронная сессия базы данных.

    Returns:
        Ничего не возвращает.
    """
    repo = Repository(session)
    await repo.update_task(task_id=task_id, data=data)
    request_sync()


@router.patch(
    "/categories/update/{category_id}", status_code=status.HTTP_204_NO_CONTENT
)
async def update_category(
    category_id: Annotated[int, Path(gt=0)],
    data: CategoryUpdate,
    session: SessionDep,
) -> None:
    """Обновить данные категории.

    Args:
        category_id: ID категории для обновления.
        data: Новые данные категории.
        session: Асинхронная сессия базы данных.

    Returns:
        Ничего не возвращает.
    """
    repo = Repository(session)
    await repo.update_category(category_id=category_id, data=data)
    request_sync()


@router.delete("/tasks/delete/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: Annotated[int, Path(gt=0)],
    session: SessionDep,
) -> None:
    """Удалить задачу и запросить обновление отчёта.

    Args:
        task_id: ID задачи для удаления.
        session: Асинхронная сессия базы данных.

    Returns:
        Ничего не возвращает.
    """
    repo = Repository(session)
    await repo.delete_task(task_id=task_id)
    request_sync()


@router.delete("/tasks/clear")
async def delete_all_tasks(session: SessionDep) -> int:
    """Удалить все задачи и запросить обновление отчёта.

    Args:
        session: Асинхронная сессия базы данных.

    Returns:
        Количество удалённых задач.
    """
    repo = Repository(session)
    deleted_total = await repo.delete_all_tasks()
    request_sync()
    return deleted_total


@router.delete(
    "/categories/delete/{category_id}", status_code=status.HTTP_204_NO_CONTENT
)
async def delete_category(
    category_id: Annotated[int, Path(gt=0)],
    session: SessionDep,
) -> None:
    """Удалить категорию вместе со связанными задачами.

    Args:
        category_id: ID категории для удаления.
        session: Асинхронная сессия базы данных.

    Returns:
        Ничего не возвращает.
    """
    repo = Repository(session)
    await repo.delete_category(category_id=category_id)
    request_sync()
