
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# Схема для добавления новой услуги
class ServiceCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: Decimal = Field(ge=0)


# Схема для изменения услуги
class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[Decimal] = Field(default=None, ge=0)


# Схема для отображения услуги
class ServiceResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    price: Decimal

    model_config = ConfigDict(from_attributes=True)
