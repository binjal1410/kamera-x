from celery import Celery
from app.config import settings

celery_app = Celery(
    "kamerax_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Jakarta",
    enable_utc=True,
    imports=["worker.tasks"]
)
