
from repair_service.app.db.database import Base, engine

# Импортируем модели микросервиса,
# чтобы SQLAlchemy зарегистрировал их
from repair_service.app.models import entities


def create_tables():
    print("Создание таблиц микросервиса «Прозрачный ремонт»...")

    Base.metadata.create_all(bind=engine)

    print("Таблицы микросервиса успешно созданы!")


if __name__ == "__main__":
    create_tables()
