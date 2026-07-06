import logging
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import settings

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler()]
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.APP_NAME,
    description="Kamera X Generative Art Backend API",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to appropriate origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static folder for local development uploads and results serving
app.mount("/static", StaticFiles(directory=settings.STATIC_DIR), name="static")

# Custom error response formatter
def format_error_response(code: str, message: str, status_code: int) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "error",
            "error": {
                "code": code,
                "message": message
            }
        }
    )

# Exception handlers to match specifications
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    # Try to map HTTP status codes to spec error codes
    code = "INTERNAL_SERVER_ERROR"
    if exc.status_code == 401:
        code = "UNAUTHORIZED"
    elif exc.status_code == 403:
        code = "FORBIDDEN"
    elif exc.status_code == 404:
        code = "NOT_FOUND"
    elif exc.status_code == 413:
        code = "IMAGE_TOO_LARGE"
    elif exc.status_code == 429:
        code = "RATE_LIMIT_EXCEEDED"
    elif exc.status_code == 400:
        code = "INVALID_FILTER_ID"
        
    return format_error_response(code, exc.detail, exc.status_code)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Format request parameter validation errors
    errors = exc.errors()
    message = "Request validation failed."
    if errors:
        loc = " -> ".join(str(x) for x in errors[0].get("loc", []))
        msg = errors[0].get("msg", "Unknown validation error")
        message = f"Validation error at {loc}: {msg}"
    return format_error_response("INVALID_REQUEST", message, status.HTTP_400_BAD_REQUEST)

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    logger.exception("An unhandled exception occurred")
    return format_error_response(
        "MODEL_INFERENCE_FAILED",
        f"Server error: {str(exc)}",
        status.HTTP_500_INTERNAL_SERVER_ERROR
    )

# Import routes
from app.api.auth import router as auth_router
from app.api.filters import router as filters_router
from app.api.process import router as process_router

# Include API Routers
app.include_router(auth_router, prefix="/api/v1")
app.include_router(filters_router, prefix="/api/v1")
app.include_router(process_router, prefix="/api/v1")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "app": settings.APP_NAME}

@app.get("/api/v1/health")
async def detailed_health_check():
    health_status = {
        "status": "healthy",
        "redis": "disconnected",
        "database": "disconnected",
        "s3": "disconnected"
    }
    
    # 1. Check Redis
    from app.rate_limit import redis_client
    if redis_client:
        try:
            if redis_client.ping():
                health_status["redis"] = "connected"
        except Exception as e:
            health_status["redis"] = f"error: {str(e)}"
            health_status["status"] = "unhealthy"
    else:
        health_status["redis"] = "disabled (local fallback)"

    # 2. Check Database
    if settings.DATABASE_URL:
        try:
            import sqlalchemy
            db_args = {"timeout": 5} if "sqlite" in settings.DATABASE_URL else {}
            engine = sqlalchemy.create_engine(settings.DATABASE_URL, connect_args=db_args)
            with engine.connect() as conn:
                conn.execute(sqlalchemy.text("SELECT 1"))
            health_status["database"] = "connected"
        except Exception as e:
            health_status["database"] = f"error: {str(e)}"
            health_status["status"] = "unhealthy"

    # 3. Check S3
    from app.s3 import s3_client
    if s3_client and settings.S3_BUCKET_NAME:
        try:
            s3_client.list_buckets()
            health_status["s3"] = "connected"
        except Exception as e:
            health_status["s3"] = f"error: {str(e)}"
            health_status["status"] = "unhealthy"
    else:
        health_status["s3"] = "disabled (local fallback)"

    status_code = status.HTTP_200_OK if health_status["status"] == "healthy" else status.HTTP_503_SERVICE_UNAVAILABLE
    return JSONResponse(status_code=status_code, content=health_status)
