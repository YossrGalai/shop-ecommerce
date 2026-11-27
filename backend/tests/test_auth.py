def test_register_login_me(client):
    creds = {"email": "a@b.tn", "password": "secret1"}
    r = client.post("/api/auth/register", json=creds)
    assert r.status_code == 201 and r.json()["role"] == "user"
    token = client.post("/api/auth/login", json=creds).json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.json()["email"] == "a@b.tn"


def test_register_duplicate(client):
    creds = {"email": "a@b.tn", "password": "secret1"}
    client.post("/api/auth/register", json=creds)
    assert client.post("/api/auth/register", json=creds).status_code == 409


def test_login_wrong_password(client):
    client.post("/api/auth/register", json={"email": "a@b.tn", "password": "secret1"})
    assert client.post("/api/auth/login", json={"email": "a@b.tn", "password": "bad-pass"}).status_code == 401


def test_me_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer nope"}).status_code == 401
