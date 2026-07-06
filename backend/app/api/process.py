import os
import logging
import shutil
import uuid
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, Header, HTTPException, status, Depends, BackgroundTasks
from fastapi.responses import JSONResponse

from app.auth import get_current_device_id
from app.rate_limit import check_rate_limit
from app.config import settings
from app.jobs import set_job_status, get_job_status, set_idempotency, get_idempotency
from app.schemas import ProcessAsyncResponse, ProcessAsyncData, ProcessStatusResponse, ProcessStatusData
from app.api.filters import ALL_FILTERS

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Image Processing"])

@router.post(
    "/process-image",
    response_model=ProcessAsyncResponse,
    status_code=status.HTTP_202_ACCEPTED,
    dependencies=[Depends(check_rate_limit)]
)
async def process_image_endpoint(
    background_tasks: BackgroundTasks,
    image: UploadFile = File(..., description="JPEG or PNG image file"),
    filter_id: str = Form(..., description="Target filter ID"),
    intensity: float = Form(1.0, description="Intensity of the filter (0.0 to 1.0)"),
    output_resolution: str = Form("preview", description="Resolution target (preview or full)"),
    idempotency_key: Optional[str] = Header(None, alias="Idempotency-Key"),
    device_id: str = Depends(get_current_device_id)
):
    # 1. Check idempotency cache
    if idempotency_key:
        cached_res = get_idempotency(idempotency_key)
        if cached_res:
            logger.info(f"Returning cached response for idempotency key: {idempotency_key}")
            return JSONResponse(status_code=status.HTTP_202_ACCEPTED, content=cached_res)

    # 2. Check image content type & file size
    # Check size by seeking to the end
    image.file.seek(0, os.SEEK_END)
    file_size = image.file.tell()
    image.file.seek(0) # reset stream position

    if file_size > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Ukuran gambar melebihi batas 10MB."
        )

    # 3. Validate filter_id
    valid_filter_ids = [f.filter_id for f in ALL_FILTERS]
    if filter_id not in valid_filter_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="filter_id tidak dikenali/tidak aktif"
        )

    # 4. Generate Job ID and save source image
    job_id = f"job_{uuid.uuid4().hex[:8]}"
    input_filename = f"{job_id}_input.jpg"
    input_path = os.path.join(settings.UPLOAD_DIR, input_filename)

    with open(input_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    set_job_status(job_id, "queued")

    # 5. Delegate to Celery if available, otherwise fallback to local BackgroundTasks
    use_celery = False
    try:
        from worker.celery_app import celery_app
        from worker.tasks import process_style_transfer
        process_style_transfer.delay(job_id, input_path, filter_id, intensity, output_resolution)
        use_celery = True
        logger.info(f"Successfully enqueued job {job_id} to Celery")
    except Exception as e:
        logger.warning(f"Failed to use Celery for job {job_id} ({e}). Falling back to BackgroundTasks.")

    if not use_celery:
        from worker.tasks import perform_style_transfer_sync
        background_tasks.add_task(
            perform_style_transfer_sync,
            job_id, input_path, filter_id, intensity, output_resolution
        )

    # 6. Build response content
    response_content = {
        "status": "processing",
        "data": {
            "job_id": job_id,
            "poll_url": f"/api/v1/process-image/status/{job_id}",
            "estimated_time_ms": 4000
        }
    }

    # Save to idempotency cache
    if idempotency_key:
        set_idempotency(idempotency_key, response_content)

    return JSONResponse(status_code=status.HTTP_202_ACCEPTED, content=response_content)


@router.get(
    "/process-image/status/{job_id}",
    response_model=ProcessStatusResponse,
    status_code=status.HTTP_200_OK
)
async def get_process_status(
    job_id: str,
    device_id: str = Depends(get_current_device_id)
):
    job = get_job_status(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job tidak ditemukan."
        )

    status_str = job.get("status")

    if status_str == "completed":
        return ProcessStatusResponse(
            status="completed",
            data=ProcessStatusData(
                job_id=job_id,
                result_image_url=job.get("result_image_url")
            )
        )
    elif status_str == "failed":
        return ProcessStatusResponse(
            status="failed",
            error=job.get("error")
        )
    else: # queued or processing
        return ProcessStatusResponse(
            status=status_str,
            data=ProcessStatusData(
                job_id=job_id
            )
        )
