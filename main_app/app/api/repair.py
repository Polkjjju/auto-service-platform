from fastapi import APIRouter

from main_app.app.services.repair_service_client import (
    get_repair_tasks,
    get_repair_task,
    create_repair_task,
    update_repair_task,
    update_repair_status,
    get_repair_history,
    delete_repair_task,
)

router = APIRouter(
    prefix="/repair",
    tags=["Прозрачный ремонт"]
)


@router.get("/tasks")
def read_repair_tasks():
    return get_repair_tasks()


@router.get("/tasks/{task_id}")
def read_repair_task(task_id: int):
    return get_repair_task(task_id)


@router.post("/tasks")
def add_repair_task(data: dict):
    return create_repair_task(data)


@router.put("/tasks/{task_id}")
def edit_repair_task(task_id: int, data: dict):
    return update_repair_task(task_id, data)


@router.patch("/tasks/{task_id}/status")
def edit_repair_status(task_id: int, data: dict):
    return update_repair_status(task_id, data)


@router.get("/tasks/{task_id}/history")
def read_repair_history(task_id: int):
    return get_repair_history(task_id)


@router.delete("/tasks/{task_id}")
def remove_repair_task(task_id: int):
    return delete_repair_task(task_id)