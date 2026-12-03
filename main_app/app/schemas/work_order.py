
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# Схема для создания заказ-наряда
class WorkOrderCreate(BaseModel):
    vehicle_id: int
    description: str
    service_ids: list[int] = Field(default_factory=list)


# Схема для изменения заказ-наряда
class WorkOrderUpdate(BaseModel):
    description: Optional[str] = None
    status: Optional[str] = None
    total_cost: Optional[Decimal] = Field(default=None, ge=0)
    service_ids: Optional[list[int]] = None


# Схема для отображения заказ-наряда
class WorkOrderResponse(BaseModel):

    id: int
    vehicle_id: int
    description: str
    status: str
    total_cost: Decimal
    created_at: datetime
    service_ids: list[int]

    model_config = ConfigDict(from_attributes=True)
