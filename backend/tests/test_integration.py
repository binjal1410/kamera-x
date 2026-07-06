import os
import io
import pytest
import redis
import boto3
from botocore.exceptions import NoCredentialsError
from app.config import settings

# Determine if S3 credentials are provided for testing
has_s3_creds = bool(
    settings.AWS_ACCESS_KEY_ID and 
    settings.AWS_SECRET_ACCESS_KEY and 
    settings.S3_BUCKET_NAME
)

# Determine if a non-localhost production-like Redis URL is configured
has_prod_redis = bool(
    settings.REDIS_URL and 
    "localhost" not in settings.REDIS_URL and 
    "127.0.0.1" not in settings.REDIS_URL
)

@pytest.mark.skipif(not has_s3_creds, reason="AWS S3 credentials not configured.")
def test_s3_integration_upload():
    """
    Integration test directly verifying S3 file upload using real AWS keys.
    """
    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_REGION
    )
    
    test_file_content = b"integration-test-image-data-payload"
    test_filename = "integration_test_temp.jpg"
    
    # Upload test object
    try:
        s3.put_object(
            Bucket=settings.S3_BUCKET_NAME,
            Key=f"results/{test_filename}",
            Body=io.BytesIO(test_file_content),
            ContentType="image/jpeg"
        )
        
        # Verify download viability
        res = s3.get_object(Bucket=settings.S3_BUCKET_NAME, Key=f"results/{test_filename}")
        downloaded_content = res["Body"].read()
        assert downloaded_content == test_file_content
        
        # Clean up
        s3.delete_object(Bucket=settings.S3_BUCKET_NAME, Key=f"results/{test_filename}")
    except (NoCredentialsError, ClientError) as e:
        pytest.fail(f"S3 connection failed: {e}")

@pytest.mark.skipif(not has_prod_redis, reason="Production Redis server credentials not configured.")
def test_redis_integration_connection():
    """
    Integration test verifying production Redis server accessibility and command viability.
    """
    try:
        client = redis.from_url(settings.REDIS_URL, decode_responses=True)
        # Check active connection
        assert client.ping() is True
        
        # Perform test operations
        test_key = "integration_test_check"
        client.setex(test_key, 10, "passed")
        val = client.get(test_key)
        assert val == "passed"
        
        client.delete(test_key)
    except redis.RedisError as e:
        pytest.fail(f"Redis integration check failed: {e}")
