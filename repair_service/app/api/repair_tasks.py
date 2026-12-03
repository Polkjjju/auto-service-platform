
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from repair_service.app.db.database import get_db
from repair_service.app.models.entities import RepairTask, RepairHistory
from repair_service.app.schemas.repair_task import (
    RepairTaskCreate,
    RepairTaskUpdate,
    RepairTaskResponse,
    RepairHistoryResponse,
)


router = APIRouter(
    prefix="/repair-tasks",
    tags=["Прозрачный ремонт"],
)


# Допустимые статусы ремонтной задачи
VALID_STATUSES = {
    "pending",
    "in_progress",
    "completed",
    "cancelled",
}


# Данные для изменения статуса ремонтной задачи
class RepairStatusUpdate(BaseModel):
    status: str
    changed_by: str
    comment: Optional[str] = None


# Получение списка всех ремонтных задач
@router.get("/", response_model=list[RepairTaskResponse])
def get_repair_tasks(db: Session = Depends(get_db)):
    return db.query(RepairTask).order_by(RepairTask.id).all()


# Получение конкретной ремонтной задачи
@router.get("/{task_id}", response_model=RepairTaskResponse)
def get_repair_task(
    task_id: int,
    db: Session = Depends(get_db),
):
    task = db.query(RepairTask).filter(
        RepairTask.id == task_id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Ремонтная задача не найдена",
        )

    return task


# Создание новой ремонтной задачи
@router.post("/", response_model=RepairTaskResponse)
def create_repair_task(
    task_data: RepairTaskCreate,
    db: Session = Depends(get_db),
):
    task = RepairTask(**task_data.model_dump())

    db.add(task)
    db.flush()

    # Записываем создание задачи в историю
    history_record = RepairHistory(
        repair_task_id=task.id,
        old_status=None,
        new_status=task.status,
        comment="Ремонтная задача создана",
        changed_by=task.mechanic_name or "Система",
    )

    db.add(history_record)
    db.commit()
    db.refresh(task)

    return task


# Изменение описания или механика
@router.put("/{task_id}", response_model=RepairTaskResponse)
def update_repair_task(
    task_id: int,
    task_data: RepairTaskUpdate,
    db: Session = Depends(get_db),
):
    task = db.query(RepairTask).filter(
        RepairTask.id == task_id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Ремонтная задача не найдена",
        )

    update_data = task_data.model_dump(exclude_unset=True)

    # Статус изменяется только через отдельный маршрут,
    # чтобы изменение обязательно попадало в историю
    if "status" in update_data:
        raise HTTPException(
            status_code=400,
            detail="Для изменения статуса используйте PATCH",
        )

    if update_data.get("description") is None:
        if "description" in update_data:
            raise HTTPException(
                status_code=422,
                detail="Описание работы не может быть пустым",
            )

    for field, value in update_data.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)

    return task


# Изменение статуса с обязательной записью в историю
@router.patch(
    "/{task_id}/status",
    response_model=RepairTaskResponse,
)
def update_repair_status(
    task_id: int,
    status_data: RepairStatusUpdate,
    db: Session = Depends(get_db),
):
    task = db.query(RepairTask).filter(
        RepairTask.id == task_id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Ремонтная задача не найдена",
        )

    if status_data.status not in VALID_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=(
                "Недопустимый статус. Используйте: "
                "pending, in_progress, completed, cancelled"
            ),
        )

    old_status = task.status

    # Обновляем статус задачи
    task.status = status_data.status

    # Сохраняем историю изменения
    history_record = RepairHistory(
        repair_task_id=task.id,
        old_status=old_status,
        new_status=status_data.status,
        comment=status_data.comment,
        changed_by=status_data.changed_by,
    )

    db.add(history_record)
    db.commit()
    db.refresh(task)

    return task


# Получение истории изменений ремонтной задачи
@router.get(
    "/{task_id}/history",
    response_model=list[RepairHistoryResponse],
)
def get_repair_history(
    task_id: int,
    db: Session = Depends(get_db),
):
    task = db.query(RepairTask).filter(
        RepairTask.id == task_id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Ремонтная задача не найдена",
        )

    return (
        db.query(RepairHistory)
        .filter(RepairHistory.repair_task_id == task_id)
        .order_by(RepairHistory.changed_at, RepairHistory.id)
        .all()
    )


# Удаление ремонтной задачи
@router.delete("/{task_id}")
def delete_repair_task(
    task_id: int,
    db: Session = Depends(get_db),
):
    task = db.query(RepairTask).filter(
        RepairTask.id == task_id
    ).first()

    if task is None:
        raise HTTPException(
            status_code=404,
            detail="Ремонтная задача не найдена",
        )

    db.delete(task)
    db.commit()

    return {
        "message": "Ремонтная задача успешно удалена",
        "task_id": task_id,
    }
