FROM python:3.14-slim

WORKDIR /app

# Установка зависимостей проекта
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Копирование основного приложения
COPY main_app ./main_app

# Порт основного приложения
EXPOSE 8000

# Запуск FastAPI
CMD ["uvicorn", "main_app.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
