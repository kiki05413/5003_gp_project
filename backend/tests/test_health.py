from fastapi.testclient import TestClient

from app.main import create_app


def test_health_is_public_and_reports_environment() -> None:
    client = TestClient(create_app())

    response = client.get("/api/v1/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["environment"] == "development"
    assert payload["timestamp"]


def test_root_points_to_openapi_docs() -> None:
    client = TestClient(create_app())

    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["docs"] == "/docs"
