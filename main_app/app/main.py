
from fastapi import FastAPI

# Импортируем маршрутизаторы
from main_app.app.api.clients import router as clients_router
from main_app.app.api.vehicles import router as vehicles_router
from main_app.app.api.services import router as services_router
from main_app.app.api.work_orders import router as work_orders_router
from main_app.app.api.repair import router as repair_router

# Создание основного приложения АИС «Автосервис»
app = FastAPI(
    title="АИС Автосервис",
    description="Информационная система управления автосервисом",
    version="1.0.0"
)


# Подключение API-маршрутов
app.include_router(clients_router)
app.include_router(vehicles_router)
app.include_router(services_router)
app.include_router(work_orders_router)
app.include_router(repair_router)


# Главная страница API
@app.get("/", tags=["Главная"])
def read_root():
    return {
        "message": "Добро пожаловать в АИС Автосервис",
        "service": "main_app",
        "status": "Работает"
    }


# Проверка состояния приложения
@app.get("/health", tags=["Проверка"])
def health_check():
    return {
        "status": "ok",
        "service": "main_app"
    }
