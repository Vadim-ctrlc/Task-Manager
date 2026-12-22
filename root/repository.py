"""Модуль репозитория для работы с данными менеджера задач.

Содержит класс Repository, реализующий асинхронные операции получения,
создания, обновления и удаления задач, категорий и статусов
с использованием SQLAlchemy и асинхронной сессии базы данных.
"""

from datetime import datetime

from database import Categories, Statuses, Tasks
from shared.schemas import TaskGet

from sqlalchemy import delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from errors import (
    CategoryNotFound,
    FetchFromDatabaseFailed,
    TaskNotFound,
    CategoryInUse,
    CategoryAlreadyExists,
)
from schemas import (
    CategoryCreate,
    CategoryGet,
    CategoryUpdate,
    StatusGet,
    TaskCreate,
    TaskUpdate,
)
from seed import DEFAULT_STATUS


class Repository:
    """Репозиторий для выполнения операций с данными базы данных.

    Attributes:
        session (AsyncSession): Асинхронная сессия SQLAlchemy,
            используемая для выполнения запросов и управления
            транзакциями базы данных.
    """

    def __init__(self, session: AsyncSession) -> None:
        """Инициализировать репозиторий.

        Args:
            session (AsyncSession): Асинхронная сессия SQLAlchemy
                для взаимодействия с базой данных.

        Returns:
            None: Метод ничего не возвращает.
        """
        self.session = session

    async def get_tasks(self) -> list[TaskGet]:
        """Получить все задачи, отсортированные по дате создания.

        Returns:
            list[TaskGet]: Список задач, отсортированных по дате создания.

        Raises:
            FetchFromDatabaseFailed: Если получение данных из базы
                данных завершилось неудачно.
        """
        stmt = select(Tasks).order_by(Tasks.created_at)
        tasks = await self.session.scalars(stmt)

        if tasks is None:
            raise FetchFromDatabaseFailed

        return [TaskGet.model_validate(task) for task in tasks]

    async def get_categories(self) -> list[CategoryGet]:
        """Получить все категории, отсортированные по ID.

        Returns:
            list[CategoryGet]: Список категорий, отсортированных
                по идентификатору.

        Raises:
            FetchFromDatabaseFailed: Если получение данных из базы
                данных завершилось неудачно.
        """
        stmt = select(Categories).order_by(Categories.id)
        categories = await self.session.scalars(stmt)

        if categories is None:
            raise FetchFromDatabaseFailed

        return [CategoryGet.model_validate(category) for category in categories]

    async def get_statuses(self) -> list[StatusGet]:
        """Получить все доступные статусы.

        Returns:
            list[StatusGet]: Список доступных статусов.

        Raises:
            FetchFromDatabaseFailed: Если получение данных из базы
                данных завершилось неудачно.
        """
        stmt = select(Statuses)
        statuses = await self.session.scalars(stmt)

        if statuses is None:
            raise FetchFromDatabaseFailed

        return [StatusGet.model_validate(status) for status in statuses]

    async def category_has_tasks(self, category_id: int) -> bool:
        """Проверить, есть ли задачи, которые ссылаются на категорию.

        Args:
            category_id (int): Идентификатор категории.

        Returns:
            bool: True, если существует хотя бы одна задача,
                связанная с категорией, иначе False.
        """
        stmt = select(Tasks.id).where(Tasks.category_id == category_id).limit(1)
        result = await self.session.scalar(stmt)
        return result is not None

    async def create_task(self, data: TaskCreate) -> int:
        """Создать новую задачу.

        Args:
            data (TaskCreate): Данные для создания новой задачи,
                включая название, описание, идентификатор категории
                и необязательный срок выполнения.

        Returns:
            int: Идентификатор созданной задачи.
        """
        new_task = Tasks(
            name=data.name,
            description=data.description,
            category_id=data.category_id,
            status=DEFAULT_STATUS,
            created_at=datetime.now(),
            deadline=data.deadline,
        )

        self.session.add(new_task)
        await self.session.flush()
        new_task_id = new_task.id
        await self.session.commit()

        return new_task_id

    async def create_category(self, data: CategoryCreate) -> int:
        """Создать новую категорию.

        Args:
            data (CategoryCreate): Данные для создания категории,
                включая название и описание.

        Returns:
            int: Идентификатор созданной категории.

        Raises:
            CategoryAlreadyExists: Если категория с таким названием
                уже существует в базе данных.
        """
        new_category = Categories(name=data.name, description=data.description)

        self.session.add(new_category)

        try:
            await self.session.flush()
            new_category_id = new_category.id
            await self.session.commit()
        except IntegrityError:
            await self.session.rollback()
            raise CategoryAlreadyExists

        return new_category_id

    async def update_task(self, data: TaskUpdate, task_id: int) -> None:
        """Обновить задачу по ID.

        Args:
            data (TaskUpdate): Данные для обновления задачи.
                Изменяются только поля, переданные в объекте схемы.
            task_id (int): Идентификатор задачи, которую необходимо обновить.

        Returns:
            None: Метод ничего не возвращает.

        Raises:
            TaskNotFound: Если задача с указанным идентификатором
                не найдена в базе данных.
        """
        values = data.model_dump(exclude_unset=True, exclude={"id"})
        stmt = (
            update(Tasks)
            .where(Tasks.id == task_id)
            .values(**values)
            .returning(Tasks.id)
        )
        result = await self.session.execute(stmt)

        if result.scalar_one_or_none() is None:
            raise TaskNotFound

        await self.session.commit()

    async def update_category(self, data: CategoryUpdate, category_id: int) -> None:
        """Обновить категорию по ID.

        Args:
            data (CategoryUpdate): Данные для обновления категории.
                Изменяются только поля, переданные в объекте схемы.
            category_id (int): Идентификатор категории,
                которую необходимо обновить.

        Returns:
            None: Метод ничего не возвращает.

        Raises:
            CategoryNotFound: Если категория с указанным идентификатором
                не найдена в базе данных.
        """
        values = data.model_dump(exclude_unset=True, exclude={"id"})
        stmt = (
            update(Categories)
            .where(Categories.id == category_id)
            .values(**values)
            .returning(Categories.id)
        )
        result = await self.session.execute(stmt)

        if result.scalar_one_or_none() is None:
            raise CategoryNotFound

        await self.session.commit()

    async def delete_task(self, task_id: int) -> None:
        """Удалить задачу по ID.

        Args:
            task_id (int): Идентификатор задачи, которую необходимо удалить.

        Returns:
            None: Метод ничего не возвращает.

        Raises:
            TaskNotFound: Если задача с указанным идентификатором
                не найдена в базе данных.
        """
        task = await self.session.get(Tasks, task_id)

        if task is None:
            raise TaskNotFound

        await self.session.delete(task)
        await self.session.commit()

    async def delete_all_tasks(self) -> int:
        """Удалить все задачи.

        Returns:
            int: Количество удалённых задач.
        """
        stmt = delete(Tasks).returning(Tasks.id)
        result = await self.session.execute(stmt)
        deleted_tasks_ids = result.scalars().all()
        await self.session.commit()
        return len(deleted_tasks_ids)

    async def delete_category(self, category_id: int) -> None:
        """Удалить категорию по ID.

        Args:
            category_id (int): Идентификатор категории,
                которую необходимо удалить.

        Returns:
            None: Метод ничего не возвращает.

        Raises:
            CategoryNotFound: Если категория с указанным идентификатором
                не найдена в базе данных.
            CategoryInUse: Если с категорией связана хотя бы одна задача.
        """
        category = await self.session.get(Categories, category_id)

        if category is None:
            raise CategoryNotFound

        if await self.category_has_tasks(category_id):
            raise CategoryInUse

        await self.session.delete(category)
        await self.session.commit()
