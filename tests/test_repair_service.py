from fastapi.testclient import TestClient

from repair_service.app.main import app

client = TestClient(app)


def test_repair_service_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "repair_service"
    }


def test_repair_service_main_page():
    response = client.get("/")

    assert response.status_code == 200

    data = response.json()

    assert data["service"] == "repair_service"
    assert data["status"] == "Работает"
