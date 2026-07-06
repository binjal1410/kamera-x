from pydantic import BaseModel, Field
from typing import List, Optional, Any

# Auth Schemas
class TokenRequest(BaseModel):
    device_id: str = Field(..., description="Unique hardware UUID of the device")

class TokenData(BaseModel):
    access_token: str
    expires_in: int

class TokenResponse(BaseModel):
    status: str = "success"
    data: TokenData

# Filter Schemas
class FilterItem(BaseModel):
    filter_id: str
    display_name: str
    category: str
    type: str
    is_premium: bool
    min_app_version: str
    thumbnail_url: str

class FilterListData(BaseModel):
    filters: List[FilterItem]

class FilterListResponse(BaseModel):
    status: str = "success"
    data: FilterListData

# Process Image Schemas
class ProcessSuccessData(BaseModel):
    job_id: str
    result_image_url: str
    processing_time_ms: int
    filter_id: str

class ProcessSuccessResponse(BaseModel):
    status: str = "success"
    data: ProcessSuccessData

class ProcessAsyncData(BaseModel):
    job_id: str
    poll_url: str
    estimated_time_ms: int

class ProcessAsyncResponse(BaseModel):
    status: str = "processing"
    data: ProcessAsyncData

class ProcessStatusData(BaseModel):
    job_id: str
    result_image_url: Optional[str] = None

class ProcessStatusResponse(BaseModel):
    status: str # queued, processing, completed, failed
    data: Optional[ProcessStatusData] = None
    error: Optional[Any] = None

# Error Schemas
class ErrorDetails(BaseModel):
    code: str
    message: str

class ErrorResponse(BaseModel):
    status: str = "error"
    error: ErrorDetails
