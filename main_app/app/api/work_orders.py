
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from main_app.app.db.database import get_db
from main_app.app.models.entities import Vehicle, Service, WorkOrder
from main_app.app.schemas.work_order import (
    WorkOrderCreate,
    WorkOrderUpdate,
    WorkOrderResponse
)


router = APIRouter(
    prefix="/work-orders",
    tags=["Заказ-наряды"]
)


# Получение списка всех заказ-нарядов
@router.get("/", response_model=list[WorkOrderResponse])
def get_work_orders(db: Session = Depends(get_db)):
    return db.query(WorkOrder).all()


# Получение заказ-наряда по ID
@router.get("/{work_order_id}", response_model=WorkOrderResponse)
def get_work_order(
    work_order_id: int,
    db: Session = Depends(get_db)
):
    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if work_order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Заказ-наряд не найден"
        )

    return work_order


# Создание нового заказ-наряда
@router.post(
    "/",
    response_model=WorkOrderResponse,
    status_code=status.HTTP_201_CREATED
)
def create_work_order(
    order_data: WorkOrderCreate,
    db: Session = Depends(get_db)
):
    vehicle = db.query(Vehicle).filter(
        Vehicle.id == order_data.vehicle_id
    ).first()

    if vehicle is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Автомобиль не найден"
        )

    selected_ids = set(order_data.service_ids)

    services = db.query(Service).filter(
        Service.id.in_(selected_ids)
    ).all() if selected_ids else []

    if len(services) != len(selected_ids):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Одна или несколько услуг не найдены"
        )

    total_cost = sum(
        (service.price for service in services),
        Decimal("0.00")
    )

    new_order = WorkOrder(
        vehicle_id=order_data.vehicle_id,
        description=order_data.description,
        services=services,
        total_cost=total_cost
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    return new_order


# Изменение заказ-наряда
@router.put("/{work_order_id}", response_model=WorkOrderResponse)
def update_work_order(
    work_order_id: int,
    order_data: WorkOrderUpdate,
    db: Session = Depends(get_db)
):
    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if work_order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Заказ-наряд не найден"
        )

    update_data = order_data.model_dump(exclude_unset=True)

    if "service_ids" in update_data:
        selected_ids = set(update_data.pop("service_ids") or [])

        services = db.query(Service).filter(
            Service.id.in_(selected_ids)
        ).all() if selected_ids else []

        if len(services) != len(selected_ids):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Одна или несколько услуг не найдены"
            )

        work_order.services = services
        work_order.total_cost = sum(
            (service.price for service in services),
            Decimal("0.00")
        )

    for field, value in update_data.items():
        setattr(work_order, field, value)

    db.commit()
    db.refresh(work_order)

    return work_order


# Удаление заказ-наряда
@router.delete(
    "/{work_order_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_work_order(
    work_order_id: int,
    db: Session = Depends(get_db)
):
    work_order = db.query(WorkOrder).filter(
        WorkOrder.id == work_order_id
    ).first()

    if work_order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Заказ-наряд не найден"
        )

    db.delete(work_order)
    db.commit()
