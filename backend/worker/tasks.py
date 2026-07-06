import os
import logging
from app.config import settings
from app.jobs import set_job_status
from app.s3 import upload_file_to_storage
from worker.celery_app import celery_app
from worker.style_transfer import run_style_transfer

logger = logging.getLogger(__name__)

def _process_image_job_common(
    job_id: str,
    input_path: str,
    filter_id: str,
    intensity: float,
    output_resolution: str
):
    """
    Common business logic for image styling, sharing worker steps between
    Celery processes and FastAPI thread pools.
    """
    logger.info(f"Starting job {job_id} for filter {filter_id} (intensity: {intensity}, resolution: {output_resolution})")
    
    # 1. Update status to processing
    set_job_status(job_id, "processing")
    
    # 2. Setup output path
    output_filename = f"{job_id}_output.jpg"
    output_path = os.path.join(settings.RESULTS_DIR, output_filename)
    
    # 3. Run style transfer
    success, engine = run_style_transfer(
        input_path=input_path,
        output_path=output_path,
        filter_id=filter_id,
        intensity=intensity,
        resolution=output_resolution
    )
    
    if success:
        # 4. Upload result to storage (S3 or local static fallback)
        try:
            result_url = upload_file_to_storage(output_path, output_filename)
            logger.info(f"Job {job_id} completed successfully via {engine}. Result URL: {result_url}")
            
            # 5. Set job status as completed
            set_job_status(job_id, "completed", result_image_url=result_url, engine=engine)
            
            # Cleanup source upload file
            if os.path.exists(input_path):
                os.remove(input_path)
            # If uploaded to S3, we can remove the local results file to save space
            if settings.AWS_ACCESS_KEY_ID and settings.S3_BUCKET_NAME:
                if os.path.exists(output_path):
                    os.remove(output_path)
                    
        except Exception as upload_err:
            logger.error(f"Failed to upload result for job {job_id}: {upload_err}")
            set_job_status(
                job_id,
                "failed",
                error={
                    "code": "MODEL_INFERENCE_FAILED",
                    "message": f"Storage upload failed: {str(upload_err)}"
                }
            )
    else:
        # Style transfer failed
        logger.error(f"Job {job_id} failed during style transfer execution.")
        set_job_status(
            job_id,
            "failed",
            error={
                "code": "MODEL_INFERENCE_FAILED",
                "message": "Model AI gagal memproses gambar."
            }
        )

@celery_app.task(name="worker.tasks.process_style_transfer")
def process_style_transfer(
    job_id: str,
    input_path: str,
    filter_id: str,
    intensity: float,
    output_resolution: str
):
    """
    Celery task wrapper.
    """
    _process_image_job_common(job_id, input_path, filter_id, intensity, output_resolution)

def perform_style_transfer_sync(
    job_id: str,
    input_path: str,
    filter_id: str,
    intensity: float,
    output_resolution: str
):
    """
    Synchronous / Background task wrapper for local dev without Celery worker.
    """
    _process_image_job_common(job_id, input_path, filter_id, intensity, output_resolution)
