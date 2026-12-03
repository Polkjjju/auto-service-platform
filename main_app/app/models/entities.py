
from __future__ import annotations

from datetime import datetime
from decimal import Decimal

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Table,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from main_app.app.db.database import Base


# Связующая таблица заказ-нарядов и услуг
work_order_services = Table(
    "work_order_services",
    Base.metadata,
    Column(
        "work_order_id",
        Integer,
        ForeignKey("work_orders.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "service_id",
        Integer,
        ForeignKey("services.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


# Клиенты автосервиса
class Client(Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    email: Mapped[str | None] = mapped_column(
        String(150), unique=True, nullable=True
    )

    vehicles: Mapped[list[Vehicle]] = relationship(
        back_populates="client",
        cascade="all, delete-orphan",
    )


# Автомобили клиентов
class Vehicle(Base):
    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(
        ForeignKey("clients.id", ondelete="CASCADE"),
        nullable=False,
    )
    make: Mapped[str] = mapped_column(String(80), nullable=False)
    model: Mapped[str] = mapped_column(String(80), nullable=False)
    year: Mapped[int | None] = mapped_column(Integer, nullable=True)
    vin: Mapped[str | None] = mapped_column(
        String(17), unique=True, nullable=True
    )

    client: Mapped[Client] = relationship(back_populates="vehicles")
    work_orders: Mapped[list[WorkOrder]] = relationship(
        back_populates="vehicle"
    )


# Каталог услуг автосервиса
class Service(Base):
    __tablename__ = "services"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)

    work_orders: Mapped[list[WorkOrder]] = relationship(
        secondary=work_order_services,
        back_populates="services",
    )


# Заказ-наряды на ремонт
class WorkOrder(Base):
    __tablename__ = "work_orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(
        String(30), default="new", nullable=False
    )
    total_cost: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), default=Decimal("0.00"), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    vehicle: Mapped[Vehicle] = relationship(back_populates="work_orders")
    services: Mapped[list[Service]] = relationship(
        secondary=work_order_services,
        back_populates="work_orders",
    )
    @property
    def service_ids(self) -> list[int]:
        return [service.id for service in self.services]
