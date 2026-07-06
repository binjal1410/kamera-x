import json
import logging
import redis
from app.config import settings

logger = logging.getLogger(__name__)

# Initialize and ping Redis
redis_client = None
if settings.REDIS_URL:
    try:
        client = redis.from_url(settings.REDIS_URL, decode_responses=True)
        client.ping()
        redis_client = client
    except Exception as e:
        logger.warning(f"Redis is not available for job status tracking: {e}")

# In-memory database fallback (only works for same-process execution, e.g. eager celery or background threads)
_IN_MEMORY_JOBS = {}
_IN_MEMORY_IDEMPOTENCY = {}

def set_job_status(job_id: str, status: str, result_image_url: str = None, error: dict = None, engine: str = None, expire: int = 86400):
    """
    Saves the status, result URL, or error details of an image processing job.
    """
    job_data = {
        "status": status,
        "job_id": job_id
    }
    if result_image_url:
        job_data["result_image_url"] = result_image_url
    if error:
        job_data["error"] = error
    if engine:
        job_data["engine"] = engine

    if redis_client:
        try:
            redis_key = f"job:{job_id}"
            redis_client.setex(redis_key, expire, json.dumps(job_data))
            return
        except redis.RedisError as e:
            logger.warn(f"Redis set_job_status error: {e}. Falling back to in-memory.")

    _IN_MEMORY_JOBS[job_id] = job_data

def get_job_status(job_id: str) -> dict:
    """
    Retrieves the job status. Returns None if job not found.
    """
    if redis_client:
        try:
            redis_key = f"job:{job_id}"
            data = redis_client.get(redis_key)
            if data:
                return json.loads(data)
        except redis.RedisError as e:
            logger.warn(f"Redis get_job_status error: {e}. Falling back to in-memory.")

    return _IN_MEMORY_JOBS.get(job_id)

def set_idempotency(key: str, response_data: dict, expire: int = 86400):
    """
    Stores an idempotency key response.
    """
    if redis_client:
        try:
            redis_key = f"idempotency:{key}"
            redis_client.setex(redis_key, expire, json.dumps(response_data))
            return
        except redis.RedisError as e:
            logger.warn(f"Redis set_idempotency error: {e}. Falling back to in-memory.")

    _IN_MEMORY_IDEMPOTENCY[key] = response_data

def get_idempotency(key: str) -> dict:
    """
    Retrieves cached response data for an idempotency key.
    """
    if redis_client:
        try:
            redis_key = f"idempotency:{key}"
            data = redis_client.get(redis_key)
            if data:
                return json.loads(data)
        except redis.RedisError as e:
            logger.warn(f"Redis get_idempotency error: {e}. Falling back to in-memory.")

    return _IN_MEMORY_IDEMPOTENCY.get(key)
