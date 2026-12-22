"""Модуль обработки ошибок приложения.

Содержит пользовательские классы исключений для обработки ошибок
основного сервиса и взаимодействия с сервисом отчётов, а также функции
для преобразования исключений в HTTP-ответы и регистрации обработчика
исключений в приложении FastAPI.
"""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse


class AppError(Exception):
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    details = "Internal server error!"


class FetchFromDatabaseFailed(AppError):
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    details = "Could't fetch data from database!"


class TaskNotFound(AppError):
    status_code = status.HTTP_404_NOT_FOUND
    details = "Task with provided id not found!"


class CategoryNotFound(AppError):
    status_code = status.HTTP_404_NOT_FOUND
    details = "Category with provided id not found!"


class UnknownStatus(AppError):
    status_code = status.HTTP_422_UNPROCESSABLE_CONTENT
    details = "There is no such status in database!"


class CategoryAlreadyExists(AppError):
    status_code = status.HTTP_409_CONFLICT
    details = "Category with provided name already exists!"


class CategoryInUse(AppError):
    status_code = status.HTTP_409_CONFLICT
    details = "Category is used by existing tasks!"


class ReplyConnectionTimeout(AppError):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    details = "Reply service didn't answer before timeout!"


class ReplyReadError(AppError):
    status_code = status.HTTP_408_REQUEST_TIMEOUT
    details = "Timedout while waiting for data!"


class ReplyWriteError(AppError):
    status_code = status.HTTP_408_REQUEST_TIMEOUT
    details = "Timeout while sending data!"


class ReplyError(AppError):
    status_code = status.HTTP_502_BAD_GATEWAY
    details = "Reply service returned error!"


async def exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Обработать исключение и сформировать HTTP-ответ.

    Args:
        request (Request): Объект HTTP-запроса, вызвавшего исключение.
        exc (Exception): Перехваченное исключение, которое необходимо
            обработать.

    Returns:
        JSONResponse: HTTP-ответ в формате JSON, содержащий описание
            ошибки и соответствующий HTTP-статус.
    """
    if not isinstance(exc, AppError):
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"details": "Server internal error!"},
        )

    return JSONResponse(status_code=exc.status_code, content={"details": exc.details})


def register_exception_handler(app: FastAPI) -> None:
    """Зарегистрировать обработчик пользовательских исключений FastAPI.

    Args:
        app (FastAPI): Экземпляр приложения FastAPI,
            в котором необходимо зарегистрировать обработчик.

    Returns:
        None: Функция ничего не возвращает.
    """
    app.add_exception_handler(AppError, exception_handler)
