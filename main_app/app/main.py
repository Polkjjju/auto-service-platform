from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from main_app.app.api.clients import router as clients_router
from main_app.app.api.vehicles import router as vehicles_router
from main_app.app.api.services import router as services_router
from main_app.app.api.work_orders import router as work_orders_router
from main_app.app.api.repair import router as repair_router


# Путь к папке frontend
FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"


# Создание основного приложения
app = FastAPI(
    title="АИС Автосервис",
    description="Информационная система управления автосервисом",
    version="1.0.0"
)


# Подключение статических файлов сайта
app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR / "static"),
    name="static"
)


# Подключение API основной системы
app.include_router(clients_router)
app.include_router(vehicles_router)
app.include_router(services_router)
app.include_router(work_orders_router)
app.include_router(repair_router)


# Главная страница сайта
@app.get("/", include_in_schema=False)
def read_root():
    return FileResponse(
        FRONTEND_DIR / "index.html",
        media_type="text/html"
    )


# Проверка работоспособности основной системы
@app.get("/health", tags=["Проверка"])
def health_check():
    return {
        "status": "ok",
        "service": "main_app"
    }