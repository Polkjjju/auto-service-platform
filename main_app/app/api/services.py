
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from main_app.app.db.database import get_db
from main_app.app.models.entities import Service
from main_app.app.schemas.service import (
    ServiceCreate,
    ServiceUpdate,
    ServiceResponse
)


router = APIRouter(
    prefix="/services",
    tags=["Услуги"]
)


# Получение списка всех услуг
@router.get("/", response_model=list[ServiceResponse])
def get_services(db: Session = Depends(get_db)):
    return db.query(Service).all()


# Получение услуги по ID
@router.get("/{service_id}", response_model=ServiceResponse)
def get_service(service_id: int, db: Session = Depends(get_db)):
    service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if service is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Услуга не найдена"
        )

    return service


# Добавление новой услуги
@router.post(
    "/",
    response_model=ServiceResponse,
    status_code=status.HTTP_201_CREATED
)
def create_service(
    service_data: ServiceCreate,
    db: Session = Depends(get_db)
):
    new_service = Service(**service_data.model_dump())

    db.add(new_service)
    db.commit()
    db.refresh(new_service)

    return new_service


# Изменение информации об услуге
@router.put("/{service_id}", response_model=ServiceResponse)
def update_service(
    service_id: int,
    service_data: ServiceUpdate,
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if service is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Услуга не найдена"
        )

    update_data = service_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(service, field, value)

    db.commit()
    db.refresh(service)

    return service


# Удаление услуги
@router.delete(
    "/{service_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_service(
    service_id: int,
    db: Session = Depends(get_db)
):
    service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if service is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Услуга не найдена"
        )

    db.delete(service)
    db.commit()
