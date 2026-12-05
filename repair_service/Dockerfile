FROM python:3.14-slim

WORKDIR /app

# Установка зависимостей проекта
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Копирование микросервиса
COPY repair_service ./repair_service

# Порт микросервиса
EXPOSE 8001

# Запуск FastAPI
CMD ["uvicorn", "repair_service.app.main:app", "--host", "0.0.0.0", "--port", "8001"]
