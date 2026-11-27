def test_stats_admin_only(client, user_headers, admin_headers):
    assert client.get("/api/admin/stats").status_code == 401
    assert client.get("/api/admin/stats", headers=user_headers).status_code == 403
    stats = client.get("/api/admin/stats", headers=admin_headers).json()
    assert set(stats) == {"users", "products", "orders", "revenue"}
    assert stats["users"] >= 2
