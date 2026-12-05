import os

from pathlib import Path
from typing import Any

import httpx

from dotenv import load_dotenv
from fastapi import HTTPException


PROJECT_ROOT = Path(__file__).resolve().parents[3]

load_dotenv(PROJECT_ROOT / ".env")

REPAIR_SERVICE_URL = os.getenv(
    "REPAIR_SERVICE_URL",
    "http" + "://" + "127.0.0.1:8001"
)


def send_request(
    method: str,
    endpoint: str,
    data: dict | None = None
) -> Any:
    """
    Отправляет HTTP-запрос микросервису
    «Прозрачный ремонт».
    """
    url = f"{REPAIR_SERVICE_URL}{endpoint}"

    try:
        with httpx.Client(timeout=10.0) as client:
            response = client.request(
                method=method,
                url=url,
                json=data
            )

        if response.is_error:
            try:
                detail = response.json().get(
                    "detail",
                    "Ошибка микросервиса"
                )
            except ValueError:
                detail = "Ошибка микросервиса"

            raise HTTPException(
                status_code=response.status_code,
                detail=detail
            )

        return response.json()

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Микросервис «Прозрачный ремонт» недоступен"
        )


def get_repair_tasks():
    return send_request("GET", "/repair-tasks/")


def get_repair_task(task_id: int):
    return send_request("GET", f"/repair-tasks/{task_id}")


def create_repair_task(data: dict):
    return send_request("POST", "/repair-tasks/", data)


def update_repair_task(task_id: int, data: dict):
    return send_request("PUT", f"/repair-tasks/{task_id}", data)


def update_repair_status(task_id: int, data: dict):
    return send_request(
        "PATCH",
        f"/repair-tasks/{task_id}/status",
        data
    )


def get_repair_history(task_id: int):
    return send_request(
        "GET",
        f"/repair-tasks/{task_id}/history"
    )


def delete_repair_task(task_id: int):
    return send_request("DELETE", f"/repair-tasks/{task_id}")
