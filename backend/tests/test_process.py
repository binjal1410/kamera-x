import io
import time
import pytest

def test_process_image_unauthorized(client):
    # Test without auth header
    files = {"image": ("test.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")}
    data = {"filter_id": "expressionism_v2", "intensity": 0.8}
    response = client.post("/api/v1/process-image", files=files, data=data)
    assert response.status_code == 401
    assert response.json()["status"] == "error"
    assert response.json()["error"]["code"] == "UNAUTHORIZED"

def test_process_image_success_async(client, auth_header):
    # Test valid image request
    files = {"image": ("test.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")}
    data = {"filter_id": "expressionism_v2", "intensity": 0.8, "output_resolution": "preview"}
    
    response = client.post("/api/v1/process-image", files=files, data=data, headers=auth_header)
    assert response.status_code == 202
    json_data = response.json()
    assert json_data["status"] == "processing"
    assert "job_id" in json_data["data"]
    assert "poll_url" in json_data["data"]
    
    job_id = json_data["data"]["job_id"]
    
    # Wait briefly for background task fallback to finish processing the image
    time.sleep(1.0)
    
    # Poll status
    status_response = client.get(f"/api/v1/process-image/status/{job_id}", headers=auth_header)
    assert status_response.status_code == 200
    status_json = status_response.json()
    assert status_json["status"] in ["processing", "completed"]
    if status_json["status"] == "completed":
        assert "result_image_url" in status_json["data"]

def test_process_image_invalid_filter(client, auth_header):
    files = {"image": ("test.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")}
    data = {"filter_id": "non_existent_filter", "intensity": 0.8}
    
    response = client.post("/api/v1/process-image", files=files, data=data, headers=auth_header)
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["status"] == "error"
    assert json_data["error"]["code"] == "INVALID_FILTER_ID"

def test_process_image_too_large(client, auth_header):
    # Create a dummy payload greater than 10MB (11MB)
    large_bytes = b"0" * (11 * 1024 * 1024)
    files = {"image": ("large.jpg", io.BytesIO(large_bytes), "image/jpeg")}
    data = {"filter_id": "expressionism_v2", "intensity": 0.8}
    
    response = client.post("/api/v1/process-image", files=files, data=data, headers=auth_header)
    assert response.status_code == 413
    json_data = response.json()
    assert json_data["status"] == "error"
    assert json_data["error"]["code"] == "IMAGE_TOO_LARGE"

def test_process_image_idempotency(client, auth_header):
    idempotency_key = "unique-test-key-99999"
    files = {"image": ("test.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")}
    data = {"filter_id": "expressionism_v2", "intensity": 0.8}
    headers = {**auth_header, "Idempotency-Key": idempotency_key}
    
    # First request
    response1 = client.post("/api/v1/process-image", files=files, data=data, headers=headers)
    assert response1.status_code == 202
    job_id_1 = response1.json()["data"]["job_id"]
    
    # Second request with same idempotency key
    response2 = client.post("/api/v1/process-image", files=files, data=data, headers=headers)
    assert response2.status_code == 202
    job_id_2 = response2.json()["data"]["job_id"]
    
    # Job ID must be identical (returned cached response)
    assert job_id_1 == job_id_2

from unittest.mock import patch, MagicMock

def test_style_transfer_engine_selection(client, auth_header):
    # Test Pillow fallback engine explicitly
    with patch("worker.style_transfer.ort", None):
        files = {"image": ("test.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")}
        data = {"filter_id": "expressionism_v2", "intensity": 0.8}
        response = client.post("/api/v1/process-image", files=files, data=data, headers=auth_header)
        assert response.status_code == 202
        job_id = response.json()["data"]["job_id"]
        time.sleep(0.5)
        status_res = client.get(f"/api/v1/process-image/status/{job_id}", headers=auth_header)
        assert status_res.status_code == 200
        assert status_res.json()["data"].get("engine") == "pillow_fallback"

def test_style_transfer_onnx_engine(client, auth_header):
    # Test ONNX engine activation by mocking ort and model path checks
    mock_session = MagicMock()
    mock_session.get_inputs.return_value = [MagicMock(name="input")]
    mock_session.get_outputs.return_value = [MagicMock(name="output")]
    import numpy as np
    mock_session.run.return_value = [np.zeros((1, 3, 512, 512), dtype=np.float32)]

    with patch("worker.style_transfer.ort") as mock_ort, \
         patch("worker.style_transfer.os.path.exists", return_value=True):
        mock_ort.InferenceSession.return_value = mock_session
        mock_ort.SessionOptions = MagicMock
        
        files = {"image": ("test.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")}
        data = {"filter_id": "expressionism_v2", "intensity": 0.8}
        response = client.post("/api/v1/process-image", files=files, data=data, headers=auth_header)
        assert response.status_code == 202
        job_id = response.json()["data"]["job_id"]
        time.sleep(0.5)
        status_res = client.get(f"/api/v1/process-image/status/{job_id}", headers=auth_header)
        assert status_res.status_code == 200
        assert status_res.json()["data"].get("engine") == "onnx"
