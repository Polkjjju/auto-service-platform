import os

from pathlib import Path

from dotenv import load_dotenv

from sqlalchemy import create_engine

from sqlalchemy.engine import URL

from sqlalchemy.orm import DeclarativeBase, sessionmaker


# Определяем корневую папку проекта
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# Загружаем переменные окружения из .env
load_dotenv(PROJECT_ROOT / ".env")


# Получаем настройки подключения
DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=os.getenv("AUTO_SERVICE_DB_USER"),
    password=os.getenv("AUTO_SERVICE_DB_PASSWORD"),
    host=os.getenv("DB_HOST", "localhost"),
    port=int(os.getenv("DB_PORT", "5432")),
    database=os.getenv("AUTO_SERVICE_DB_NAME", "auto_service_db"),
)


# Создаём подключение к PostgreSQL
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
)


# Создаём фабрику сессий
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


# Базовый класс для моделей SQLAlchemy
class Base(DeclarativeBase):
    pass


# Функция получения сессии базы данных
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
