import os
import logging
import boto3
from botocore.exceptions import ClientError
from app.config import settings

logger = logging.getLogger(__name__)

# Initialize boto3 client if keys are present
s3_client = None
if settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY:
    try:
        s3_client = boto3.client(
            "s3",
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_REGION
        )
    except Exception as e:
        logger.error(f"Failed to initialize S3 client: {e}")

def upload_file_to_storage(file_path: str, filename: str) -> str:
    """
    Uploads a file to S3 if configured, otherwise falls back to local static file serving.
    Returns the public URL of the uploaded file.
    """
    # S3 Upload path
    if s3_client and settings.S3_BUCKET_NAME:
        try:
            s3_client.upload_file(
                file_path,
                settings.S3_BUCKET_NAME,
                f"results/{filename}",
                ExtraArgs={"ContentType": "image/jpeg"}
            )
            
            # Generate S3 / CloudFront URL
            if settings.CLOUDFRONT_URL:
                base_url = settings.CLOUDFRONT_URL.rstrip('/')
                return f"{base_url}/results/{filename}"
            else:
                return f"https://{settings.S3_BUCKET_NAME}.s3.{settings.AWS_REGION}.amazonaws.com/results/{filename}"
        except ClientError as e:
            logger.error(f"S3 upload error: {e}")
            # Fall back to local path on S3 failure

    # Fallback to Local static file
    dest_path = os.path.join(settings.RESULTS_DIR, filename)
    if file_path != dest_path:
        import shutil
        shutil.copy2(file_path, dest_path)
    
    # Return local static URL
    # In real production, this would be settings.HOST + settings.PORT or domain
    return f"http://localhost:8000/static/results/{filename}"
