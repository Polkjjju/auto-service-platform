
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


# Схема создания ремонтной задачи
class RepairTaskCreate(BaseModel):
    work_order_id: int
    component_name: str
    description: str
    mechanic_name: Optional[str] = None


# Схема изменения ремонтной задачи
class RepairTaskUpdate(BaseModel):
    description: Optional[str] = None
    status: Optional[str] = None
    mechanic_name: Optional[str] = None


# Схема ответа с информацией о ремонтной задаче
class RepairTaskResponse(BaseModel):
    id: int
    work_order_id: int
    component_name: str
    description: str
    status: str
    mechanic_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Схема ответа с историей изменений
class RepairHistoryResponse(BaseModel):
    id: int
    repair_task_id: int
    old_status: Optional[str] = None
    new_status: str
    comment: Optional[str] = None
    changed_by: str
    changed_at: datetime

    model_config = ConfigDict(from_attributes=True)
