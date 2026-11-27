import pytest
from fastapi.testclient import TestClient

ADMIN = {"email": "admin@test.tn", "password": "admin-pass-1"}
USER = {"email": "user@test.tn", "password": "user-pass-1"}


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DB_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("SECRET_KEY", "test-secret-key-for-pytest-only-0123456789")
    monkeypatch.setenv("ADMIN_EMAIL", ADMIN["email"])
    monkeypatch.setenv("ADMIN_PASSWORD", ADMIN["password"])
    from app.main import app

    with TestClient(app) as c:
        yield c


def _token(client, creds):
    r = client.post("/api/auth/login", json=creds)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def user_headers(client):
    client.post("/api/auth/register", json=USER)
    return _token(client, USER)


@pytest.fixture()
def admin_headers(client):
    return _token(client, ADMIN)
