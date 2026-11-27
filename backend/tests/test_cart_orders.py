def test_cart_requires_auth(client):
    assert client.get("/api/cart").status_code == 401


def test_add_remove_cart(client, user_headers):
    client.post("/api/cart/items", json={"product_id": 1, "quantity": 2}, headers=user_headers)
    cart = client.post("/api/cart/items", json={"product_id": 1, "quantity": 1}, headers=user_headers).json()
    assert cart["items"][0]["quantity"] == 3
    assert cart["total"] == round(cart["items"][0]["price"] * 3, 2)
    cart = client.delete("/api/cart/items/1", headers=user_headers).json()
    assert cart["items"] == [] and cart["total"] == 0


def test_add_unknown_product(client, user_headers):
    r = client.post("/api/cart/items", json={"product_id": 9999, "quantity": 1}, headers=user_headers)
    assert r.status_code == 404


def test_order_flow(client, user_headers):
    assert client.post("/api/orders", headers=user_headers).status_code == 400  # panier vide
    client.post("/api/cart/items", json={"product_id": 1, "quantity": 2}, headers=user_headers)
    r = client.post("/api/orders", headers=user_headers)
    assert r.status_code == 201
    order = r.json()
    assert order["status"] == "created" and order["total"] == 50.0 and len(order["items"]) == 1
    assert client.get("/api/cart", headers=user_headers).json()["items"] == []
    assert [o["id"] for o in client.get("/api/orders", headers=user_headers).json()] == [order["id"]]
