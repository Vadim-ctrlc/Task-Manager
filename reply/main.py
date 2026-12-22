"""Модуль инициализации и запуска сервиса отчетов.

Регистрирует эндпоинты.
"""

from fastapi import FastAPI

from router import router as app_router

app = FastAPI()
app.include_router(app_router)


def main():
    pass


if __name__ == "__main__":
    main()
