"""
Testes básicos de autenticação.
Para rodar: pytest tests/ -v
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_register_and_login():
    import random
    email = f"test_{random.randint(1000, 9999)}@example.com"

    # Registro
    response = client.post("/api/v1/auth/register", json={
        "name": "Test User",
        "email": email,
        "password": "senha123",
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    token = data["access_token"]

    # Perfil
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["email"] == email
