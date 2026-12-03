
from main_app.app.db.database import Base, engine

# Импортируем модели, чтобы SQLAlchemy зарегистрировал их
from main_app.app.models import entities


def create_tables():
    print("Создание таблиц основной базы данных...")

    Base.metadata.create_all(bind=engine)

    print("Таблицы основной базы данных успешно созданы!")


if __name__ == "__main__":
    create_tables()
