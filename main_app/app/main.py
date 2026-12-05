from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.requests import Request

from main_app.app.api.clients import router as clients_router
from main_app.app.api.vehicles import router as vehicles_router
from main_app.app.api.services import router as services_router
from main_app.app.api.work_orders import router as work_orders_router
from main_app.app.api.repair import router as repair_router


# Пути к папкам интерфейса
FRONTEND_DIR = Path(__file__).resolve().parent / "frontend"
TEMPLATES_DIR = Path(__file__).resolve().parent / "templates"

# Настройка шаблонизатора Jinja2
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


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


# Главная страница сайта через шаблонизатор Jinja2
@app.get("/", include_in_schema=False)
def read_root(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "page_title": "АИС «Автосервис»",
            "system_subtitle": "Информационная система"
        }
    )


# Проверка работоспособности основной системы
@app.get("/health", tags=["Проверка"])
def health_check():
    return {
        "status": "ok",
        "service": "main_app"
    }
