
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from main_app.app.db.database import get_db
from main_app.app.models.entities import Client
from main_app.app.schemas.client import ClientCreate, ClientUpdate, ClientResponse


# Создаём маршрутизатор клиентов
router = APIRouter(
    prefix="/clients",
    tags=["Клиенты"]
)


# Получение списка всех клиентов
@router.get("/", response_model=list[ClientResponse])
def get_clients(db: Session = Depends(get_db)):
    return db.query(Client).all()


# Получение клиента по идентификатору
@router.get("/{client_id}", response_model=ClientResponse)
def get_client(client_id: int, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == client_id).first()

    if client is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Клиент не найден"
        )

    return client


# Добавление нового клиента
@router.post("/", response_model=ClientResponse, status_code=status.HTTP_201_CREATED)
def create_client(client_data: ClientCreate, db: Session = Depends(get_db)):
    existing_client = db.query(Client).filter(
        (Client.phone == client_data.phone) |
        (
            (Client.email == client_data.email)
            if client_data.email is not None
            else False
        )
    ).first()

    if existing_client:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Клиент с таким телефоном или электронной почтой уже существует"
        )

    new_client = Client(**client_data.model_dump())

    db.add(new_client)
    db.commit()
    db.refresh(new_client)

    return new_client


# Изменение информации о клиенте
@router.put("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    client_data: ClientUpdate,
    db: Session = Depends(get_db)
):
    client = db.query(Client).filter(Client.id == client_id).first()

    if client is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Клиент не найден"
        )

    update_data = client_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(client, field, value)

    db.commit()
    db.refresh(client)

    return client


# Удаление клиента
@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_client(client_id: int, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == client_id).first()

    if client is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Клиент не найден"
        )

    db.delete(client)
    db.commit()
