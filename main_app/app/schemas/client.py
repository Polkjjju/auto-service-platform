
from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional


# Схема для создания нового клиента
class ClientCreate(BaseModel):
    full_name: str
    phone: str
    email: Optional[EmailStr] = None


# Схема для обновления информации о клиенте
class ClientUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None


# Схема для отображения информации о клиенте
class ClientResponse(BaseModel):
    id: int
    full_name: str
    phone: str
    email: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
