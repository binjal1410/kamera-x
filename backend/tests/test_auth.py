def test_auth_token_success(client):
    response = client.post("/api/v1/auth/token", json={"device_id": "test-uuid-12345"})
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["status"] == "success"
    assert "access_token" in json_data["data"]
    assert json_data["data"]["expires_in"] == 3600

def test_auth_token_missing_payload(client):
    response = client.post("/api/v1/auth/token", json={})
    assert response.status_code == 400
    assert response.json()["status"] == "error"
    assert response.json()["error"]["code"] == "INVALID_REQUEST"
