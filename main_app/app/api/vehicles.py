
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from main_app.app.db.database import get_db
from main_app.app.models.entities import Client, Vehicle
from main_app.app.schemas.vehicle import (
    VehicleCreate,
    VehicleUpdate,
    VehicleResponse
)


router = APIRouter(
    prefix="/vehicles",
    tags=["Автомобили"]
)


# Получение списка автомобилей
@router.get("/", response_model=list[VehicleResponse])
def get_vehicles(db: Session = Depends(get_db)):
    return db.query(Vehicle).all()


# Получение автомобиля по ID
@router.get("/{vehicle_id}", response_model=VehicleResponse)
def get_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if vehicle is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Автомобиль не найден"
        )

    return vehicle


# Добавление автомобиля
@router.post(
    "/",
    response_model=VehicleResponse,
    status_code=status.HTTP_201_CREATED
)
def create_vehicle(
    vehicle_data: VehicleCreate,
    db: Session = Depends(get_db)
):
    # Проверяем наличие владельца
    client = db.query(Client).filter(
        Client.id == vehicle_data.client_id
    ).first()

    if client is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Клиент не найден"
        )

    # Проверяем уникальность VIN
    if vehicle_data.vin:
        existing_vehicle = db.query(Vehicle).filter(
            Vehicle.vin == vehicle_data.vin
        ).first()

        if existing_vehicle:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Автомобиль с таким VIN уже существует"
            )

    new_vehicle = Vehicle(**vehicle_data.model_dump())

    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)

    return new_vehicle


# Изменение информации об автомобиле
@router.put("/{vehicle_id}", response_model=VehicleResponse)
def update_vehicle(
    vehicle_id: int,
    vehicle_data: VehicleUpdate,
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if vehicle is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Автомобиль не найден"
        )

    update_data = vehicle_data.model_dump(exclude_unset=True)

    if update_data.get("vin"):
        existing_vehicle = db.query(Vehicle).filter(
            Vehicle.vin == update_data["vin"],
            Vehicle.id != vehicle_id
        ).first()

        if existing_vehicle:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Автомобиль с таким VIN уже существует"
            )

    for field, value in update_data.items():
        setattr(vehicle, field, value)

    db.commit()
    db.refresh(vehicle)

    return vehicle


# Удаление автомобиля
@router.delete(
    "/{vehicle_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == vehicle_id
    ).first()

    if vehicle is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Автомобиль не найден"
        )

    db.delete(vehicle)
    db.commit()
