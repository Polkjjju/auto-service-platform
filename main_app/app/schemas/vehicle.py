
from pydantic import BaseModel, ConfigDict
from typing import Optional


# Схема для добавления автомобиля
class VehicleCreate(BaseModel):
    client_id: int
    make: str
    model: str
    year: Optional[int] = None
    vin: Optional[str] = None


# Схема для изменения информации об автомобиле
class VehicleUpdate(BaseModel):
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None
    vin: Optional[str] = None


# Схема для отображения автомобиля
class VehicleResponse(BaseModel):
    id: int
    client_id: int
    make: str
    model: str
    year: Optional[int] = None
    vin: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
