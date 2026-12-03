
from fastapi import FastAPI

# Импортируем маршруты микросервиса
from repair_service.app.api.repair_tasks import router as repair_tasks_router


# Создание микросервиса «Прозрачный ремонт»
app = FastAPI(
    title="Прозрачный ремонт",
    description=(
        "Микросервис контроля и истории "
        "выполненных ремонтных работ"
    ),
    version="1.0.0"
)


# Подключение API-маршрутов
app.include_router(repair_tasks_router)


# Главная страница микросервиса
@app.get("/", tags=["Главная"])
def read_root():
    return {
        "message": "Микросервис Прозрачный ремонт работает",
        "service": "repair_service",
        "status": "Работает"
    }


# Проверка состояния микросервиса
@app.get("/health", tags=["Проверка"])
def health_check():
    return {
        "status": "ok",
        "service": "repair_service"
    }
