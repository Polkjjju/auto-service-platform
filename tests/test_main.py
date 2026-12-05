from fastapi.testclient import TestClient

from main_app.app.main import app

client = TestClient(app)


def test_main_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": "main_app"
    }


def test_main_page_uses_jinja():
    response = client.get("/")

    assert response.status_code == 200
    assert "АИС «Автосервис»" in response.text
    assert "Информационная система" in response.text


def test_static_css_available():
    response = client.get("/static/css/style.css")

    assert response.status_code == 200
