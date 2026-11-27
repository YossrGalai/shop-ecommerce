def test_list_and_get(client):
    products = client.get("/api/products").json()
    assert len(products) >= 1
    first = client.get(f"/api/products/{products[0]['id']}")
    assert first.status_code == 200 and "price" in first.json()


def test_search_and_category(client):
    assert all("shirt" in p["name"].lower() for p in client.get("/api/products", params={"q": "shirt"}).json())
    assert all(p["category"] == "chaussures" for p in client.get("/api/products", params={"category": "chaussures"}).json())


def test_not_found(client):
    assert client.get("/api/products/9999").status_code == 404


def test_create_requires_admin(client, user_headers, admin_headers):
    body = {"name": "Veste", "price": 99.0, "description": "d", "category": "vetements"}
    assert client.post("/api/products", json=body).status_code == 401
    assert client.post("/api/products", json=body, headers=user_headers).status_code == 403
    r = client.post("/api/products", json=body, headers=admin_headers)
    assert r.status_code == 201 and r.json()["name"] == "Veste"


def test_create_validation(client, admin_headers):
    assert client.post("/api/products", json={"name": "X", "price": -1}, headers=admin_headers).status_code == 422
