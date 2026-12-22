"""Модуль HTTP-клиента для взаимодействия с сервисом отчётов.

Содержит клиент ReplyClient, который обеспечивает получение отчётов
и передачу данных о задачах между основным сервисом и сервисом отчётов
посредством HTTP-запросов.
"""

import httpx

from shared.schemas import ReplyGet, TaskGet
from errors import ReplyError, ReplyReadError, ReplyWriteError


class ReplyClient:
    """Клиент для взаимодействия с сервисом отчётов.

    Attributes:
        client (httpx.AsyncClient): Асинхронный HTTP-клиент,
            используемый для отправки запросов сервису отчётов.
    """

    def __init__(self, client: httpx.AsyncClient) -> None:
        """Инициализировать HTTP-клиент сервиса отчётов.

        Args:
            client (httpx.AsyncClient): Экземпляр асинхронного HTTP-клиента
                для выполнения HTTP-запросов.

        Returns:
            None: Метод ничего не возвращает.
        """
        self.client = client

    async def get_reply(self, tasks: list[TaskGet]) -> list[ReplyGet]:
        """Получить отчёт от сервиса reply.

        Args:
            tasks (TaskGet): Массив задач.

        Returns:
            list[ReplyGet]: Список объектов отчёта, содержащих
                количество задач по соответствующим статусам.

        Raises:
            ReplyReadError: Если при выполнении запроса произошло
                превышение времени ожидания ответа.
            ReplyError: Если произошла HTTP-ошибка или получен ответ
                с некорректным форматом данных.
        """
        try:
            response = await self.client.post(
                "/tasks/reply", json=[task.model_dump(mode="json") for task in tasks]
            )
            response.raise_for_status()
        except httpx.TimeoutException as exc:
            raise ReplyReadError from exc
        except httpx.HTTPError as exc:
            raise ReplyError from exc

        try:
            return [ReplyGet.model_validate(item) for item in response.json()]
        except (ValueError, TypeError) as exc:
            raise ReplyError from exc

    async def sync_tasks(self, data: list[TaskGet]) -> None:
        """Передать снимок задач сервису reply.

        Args:
            data (list[TaskGet]): Список задач для синхронизации,
                содержащий актуальные данные основного сервиса.

        Returns:
            None: Метод ничего не возвращает.

        Raises:
            ReplyWriteError: Если при отправке запроса произошло
                превышение времени ожидания ответа.
            ReplyError: Если при отправке данных произошла HTTP-ошибка.
        """
        payload = [task.model_dump(mode="json") for task in data]

        try:
            response = await self.client.post("/tasks/sync", json=payload)
            response.raise_for_status()
        except httpx.TimeoutException as exc:
            raise ReplyWriteError from exc
        except httpx.HTTPError as exc:
            raise ReplyError from exc
