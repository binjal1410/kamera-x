import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "KameraXBackend"
    ENV: str = "development"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Security
    JWT_SECRET: str = "supersecretjwtsecretkeyreplaceinproductionvalue1234567890"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Database
    DATABASE_URL: str = "sqlite:///./kamerax.db"
    
    # AWS S3 (Optional)
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_REGION: str = "ap-southeast-3"
    S3_BUCKET_NAME: str = ""
    CLOUDFRONT_URL: str = ""

    # Directories
    BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    STATIC_DIR: str = os.path.join(BASE_DIR, "static")
    RESULTS_DIR: str = os.path.join(STATIC_DIR, "results")
    UPLOAD_DIR: str = os.path.join(STATIC_DIR, "uploads")

    from pydantic import model_validator
    
    @model_validator(mode="after")
    def validate_production(self) -> 'Settings':
        if self.ENV == "production":
            if not self.REDIS_URL or "localhost" in self.REDIS_URL or "127.0.0.1" in self.REDIS_URL:
                raise ValueError("In production mode, REDIS_URL is required and must not point to localhost.")
            if not self.DATABASE_URL or self.DATABASE_URL.startswith("sqlite"):
                raise ValueError("In production mode, DATABASE_URL is required and must point to a production-ready database (e.g. PostgreSQL).")
            if self.JWT_SECRET == "supersecretjwtsecretkeyreplaceinproductionvalue1234567890":
                raise ValueError("In production mode, JWT_SECRET must be updated to a secure, unique secret key.")
            if not self.AWS_ACCESS_KEY_ID or not self.S3_BUCKET_NAME:
                raise ValueError("In production mode, AWS S3 storage configurations (AWS_ACCESS_KEY_ID and S3_BUCKET_NAME) are required.")
        return self

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()

# Ensure directories exist
os.makedirs(settings.RESULTS_DIR, exist_ok=True)
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
