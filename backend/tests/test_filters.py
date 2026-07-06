def test_get_filters_success(client):
    response = client.get("/api/v1/filters?platform=android")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["status"] == "success"
    assert "filters" in json_data["data"]
    assert len(json_data["data"]["filters"]) > 0

def test_get_filters_missing_platform(client):
    response = client.get("/api/v1/filters")
    # Missing required query param platform should return a 400 with kustom formatter
    assert response.status_code == 400
    assert response.json()["status"] == "error"
    assert response.json()["error"]["code"] == "INVALID_REQUEST"

def test_get_filters_invalid_platform(client):
    response = client.get("/api/v1/filters?platform=windows")
    assert response.status_code == 400
    assert response.json()["status"] == "error"
    assert response.json()["error"]["code"] == "INVALID_REQUEST"

def test_get_filters_version_compatibility(client):
    # Get filters for a lower version app (min app version of expressionism_v2 is 1.1.0)
    response_low = client.get("/api/v1/filters?platform=android&app_version=1.0.0")
    assert response_low.status_code == 200
    filters_low = response_low.json()["data"]["filters"]
    has_expressionism_low = any(f["filter_id"] == "expressionism_v2" for f in filters_low)
    assert not has_expressionism_low

    # Get filters for a higher version app
    response_high = client.get("/api/v1/filters?platform=android&app_version=1.1.0")
    assert response_high.status_code == 200
    filters_high = response_high.json()["data"]["filters"]
    has_expressionism_high = any(f["filter_id"] == "expressionism_v2" for f in filters_high)
    assert has_expressionism_high
