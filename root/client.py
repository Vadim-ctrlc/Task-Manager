import httpx

from shared.schemas import ReplyGet, TaskGet
from errors import ReplyError, ReplyReadError, ReplyWriteError


class ReplyClient:
    """Клиент для взаимодействия с сервисом отчётов."""

    def __init__(self, client: httpx.AsyncClient) -> None:
        self.client = client

    async def get_reply(self) -> list[ReplyGet]:
        """Получить отчёт от сервиса reply.

        Returns:
            list[ReplyGet]: Количество задач по статусам.
        """
        try:
            response = await self.client.get("/tasks/reply")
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
            data (list[TaskGet]): Список задач для синхронизации.

        Returns:
            None
        """
        payload = [task.model_dump(mode="json") for task in data]

        try:
            response = await self.client.post("/tasks/sync", json=payload)
            response.raise_for_status()
        except httpx.TimeoutException as exc:
            raise ReplyWriteError from exc
        except httpx.HTTPError as exc:
            raise ReplyError from exc
