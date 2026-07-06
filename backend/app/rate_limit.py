import logging
import time
from fastapi import Request, HTTPException, status, Depends
import redis

from app.config import settings
from app.auth import get_current_device_id

logger = logging.getLogger(__name__)

# Initialize and ping Redis
redis_client = None
if settings.REDIS_URL:
    try:
        client = redis.from_url(settings.REDIS_URL, decode_responses=True)
        client.ping()
        redis_client = client
    except Exception as e:
        logger.warning(f"Could not connect to Redis for rate limiting: {e}")

# Simple in-memory fallback rate limiter for testing or dev without Redis
IN_MEMORY_LIMITS = {} # format: {device_id: [timestamps]}

def check_rate_limit(device_id: str = Depends(get_current_device_id)):
    """
    Limits requests to 30 per minute per JWT token.
    Uses Redis with a sliding window, falling back to local memory.
    """
    limit = 30
    window = 60 # 60 seconds
    
    current_time = time.time()
    
    # 1. Try Redis Rate Limiting
    if redis_client:
        try:
            key = f"rate_limit:{device_id}"
            
            # Use Redis pipeline to make operations atomic
            pipe = redis_client.pipeline()
            # Remove timestamps older than current window
            pipe.zremrangebyscore(key, 0, current_time - window)
            # Add current timestamp
            pipe.zadd(key, {str(current_time): current_time})
            # Get total requests in the window
            pipe.zcard(key)
            # Set key expiration to window size
            pipe.expire(key, window)
            
            # Execute pipeline
            _, _, count, _ = pipe.execute()
            
            if count > limit:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Rate limit exceeded. Maximum 30 requests per minute."
                )
            return device_id
        except redis.RedisError as e:
            logger.warn(f"Redis rate limiter error: {e}. Falling back to in-memory.")

    # 2. Fallback to In-Memory Rate Limiting
    timestamps = IN_MEMORY_LIMITS.setdefault(device_id, [])
    # Clean up old timestamps
    IN_MEMORY_LIMITS[device_id] = [t for t in timestamps if t > current_time - window]
    
    if len(IN_MEMORY_LIMITS[device_id]) >= limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Maximum 30 requests per minute."
        )
        
    IN_MEMORY_LIMITS[device_id].append(current_time)
    return device_id
