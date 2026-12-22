"""Модуль маршрутизации API основного сервиса менеджера задач.

Содержит HTTP-эндпоинты для получения, создания, обновления и удаления
задач и категорий, получения списка статусов, а также взаимодействия
с отдельным сервисом отчётов.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, Path, status
from shared.schemas import ReplyGet, TaskGet
from sqlalchemy.ext.asyncio import AsyncSession

from client import ReplyClient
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
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        list[TaskGet]: Список всех задач в формате схемы TaskGet.
    """
    repo = Repository(session)
    return await repo.get_tasks()


@router.get("/tasks/reply")
async def get_reply(
    session: SessionDep, reply_client: ReplyClientDep
) -> list[ReplyGet]:
    """Получить отчёт с количеством задач по статусам.

    Args:
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.
        reply_client (ReplyClient): HTTP-клиент для взаимодействия
            с сервисом отчётов.

    Returns:
        list[ReplyGet]: Список объектов отчёта, содержащих количество
            задач для каждого статуса.
    """
    repo = Repository(session)
    tasks = await repo.get_tasks()
    return await reply_client.get_reply(tasks)


@router.get("/categories")
async def get_categories(session: SessionDep) -> list[CategoryGet]:
    """Получить список всех категорий.

    Args:
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        list[CategoryGet]: Список категорий в формате схемы CategoryGet.
    """
    repo = Repository(session)
    return await repo.get_categories()


@router.get("/statuses")
async def get_statuses(session: SessionDep) -> list[StatusGet]:
    """Получить список доступных статусов.

    Args:
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        list[StatusGet]: Список доступных статусов в формате схемы StatusGet.
    """
    repo = Repository(session)
    return await repo.get_statuses()


@router.post("/tasks/create")
async def create_task(task: TaskCreate, session: SessionDep) -> int:
    """Создать задачу.

    Args:
        task (TaskCreate): Данные для создания задачи, включая её название,
            описание, категорию и необязательный срок выполнения.
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        int: Идентификатор созданной задачи.
    """
    repo = Repository(session)
    new_task_id = await repo.create_task(task)
    return new_task_id


@router.post("/categories/create")
async def create_category(category: CategoryCreate, session: SessionDep) -> int:
    """Создать новую категорию.

    Args:
        category (CategoryCreate): Данные для создания категории,
            включая название и описание.
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        int: Идентификатор созданной категории.
    """
    repo = Repository(session)
    return await repo.create_category(category)


@router.patch("/tasks/update/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def update_task(
    task_id: Annotated[int, Path(gt=0)],
    data: TaskUpdate,
    session: SessionDep,
) -> None:
    """Обновить задачу.

    Args:
        task_id (int): Положительный идентификатор задачи,
            которую необходимо обновить.
        data (TaskUpdate): Новые данные задачи. Содержит поля,
            предназначенные для изменения.
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        None: Метод ничего не возвращает.
    """
    repo = Repository(session)
    await repo.update_task(task_id=task_id, data=data)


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
        category_id (int): Положительный идентификатор категории,
            которую необходимо обновить.
        data (CategoryUpdate): Новые данные категории,
            содержащие изменяемые поля.
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        None: Метод ничего не возвращает.
    """
    repo = Repository(session)
    await repo.update_category(category_id=category_id, data=data)


@router.delete("/tasks/delete/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    task_id: Annotated[int, Path(gt=0)],
    session: SessionDep,
) -> None:
    """Удалить задачу.

    Args:
        task_id (int): Положительный идентификатор задачи,
            которую необходимо удалить.
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        None: Метод ничего не возвращает.
    """
    repo = Repository(session)
    await repo.delete_task(task_id=task_id)


@router.delete("/tasks/clear")
async def delete_all_tasks(session: SessionDep) -> int:
    """Удалить все задачи.

    Args:
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        int: Количество удалённых задач.
    """
    repo = Repository(session)
    deleted_total = await repo.delete_all_tasks()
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
        category_id (int): Положительный идентификатор категории,
            которую необходимо удалить.
        session (AsyncSession): Асинхронная сессия базы данных,
            предоставляемая через зависимость FastAPI.

    Returns:
        None: Метод ничего не возвращает.
    """
    repo = Repository(session)
    await repo.delete_category(category_id=category_id)
