
from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from repair_service.app.db.database import Base


# Информация о выполняемых ремонтных работах
class RepairTask(Base):
    __tablename__ = "repair_tasks"

    id: Mapped[int] = mapped_column(primary_key=True)

    # Идентификатор заказ-наряда из основного приложения
    # Внешний ключ между разными базами не создаётся
    work_order_id: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        index=True,
    )

    # Узел или компонент автомобиля
    component_name: Mapped[str] = mapped_column(
        String(120),
        nullable=False,
    )

    # Описание выполняемой работы
    description: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    # Статус выполнения работы
    status: Mapped[str] = mapped_column(
        String(30),
        default="pending",
        nullable=False,
    )

    # Имя механика
    mechanic_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # История изменений данной работы
    history: Mapped[list[RepairHistory]] = relationship(
        back_populates="repair_task",
        cascade="all, delete-orphan",
    )


# История выполнения и изменения статусов ремонта
class RepairHistory(Base):
    __tablename__ = "repair_history"

    id: Mapped[int] = mapped_column(primary_key=True)

    repair_task_id: Mapped[int] = mapped_column(
        ForeignKey("repair_tasks.id", ondelete="CASCADE"),
        nullable=False,
    )

    old_status: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True,
    )

    new_status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    comment: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    changed_by: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    changed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    repair_task: Mapped[RepairTask] = relationship(
        back_populates="history",
    )
