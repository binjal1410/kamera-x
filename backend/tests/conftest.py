import os
import sys
import pytest
from fastapi.testclient import TestClient

# Ensure the backend directory is in the path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.config import settings

# Force Eager (synchronous) Celery tasks during testing
try:
    from worker.celery_app import celery_app
    celery_app.conf.update(task_always_eager=True)
except ImportError:
    pass

@pytest.fixture(scope="session")
def client():
    """
    Returns a FastAPI TestClient instance.
    """
    with TestClient(app) as test_client:
        yield test_client

@pytest.fixture(scope="session")
def auth_header(client):
    """
    Helper fixture to authenticate and return a valid Bearer token header.
    """
    res = client.post("/api/v1/auth/token", json={"device_id": "test-device-uuid"})
    assert res.status_code == 200
    token = res.json()["data"]["access_token"]
    return {"Authorization": f"Bearer {token}"}
