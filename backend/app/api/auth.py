from fastapi import APIRouter, status
from app.schemas import TokenRequest, TokenResponse, TokenData
from app.auth import create_access_token

router = APIRouter(tags=["Authentication"])

@router.post("/auth/token", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def get_auth_token(payload: TokenRequest):
    token = create_access_token(payload.device_id)
    return TokenResponse(
        status="success",
        data=TokenData(
            access_token=token,
            expires_in=3600
        )
    )
