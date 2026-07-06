from fastapi import APIRouter, Query, status
from app.schemas import FilterListResponse, FilterItem, FilterListData
from typing import Optional

router = APIRouter(tags=["Filters"])

ALL_FILTERS = [
    FilterItem(
        filter_id="retro_film_v1",
        display_name="Retro 35mm",
        category="Cinematic",
        type="on_device_shader",
        is_premium=False,
        min_app_version="1.0.0",
        thumbnail_url="http://localhost:8000/static/thumbs/retro_film.jpg"
    ),
    FilterItem(
        filter_id="basquiat_v1",
        display_name="Basquiat Art",
        category="Fine Art",
        type="on_device_shader",
        is_premium=False,
        min_app_version="1.0.0",
        thumbnail_url="http://localhost:8000/static/thumbs/basquiat.jpg"
    ),
    FilterItem(
        filter_id="expressionism_v2",
        display_name="Ekspresionisme (AI)",
        category="Fine Art",
        type="cloud_ai",
        is_premium=True,
        min_app_version="1.1.0",
        thumbnail_url="http://localhost:8000/static/thumbs/expressionism.jpg"
    ),
    FilterItem(
        filter_id="cubism_v1",
        display_name="Kubisme",
        category="Fine Art",
        type="on_device_shader",
        is_premium=True,
        min_app_version="1.0.0",
        thumbnail_url="http://localhost:8000/static/thumbs/cubism.jpg"
    ),
    FilterItem(
        filter_id="book_mosaic_v1",
        display_name="Mozaik Buku",
        category="Materials",
        type="on_device_shader",
        is_premium=True,
        min_app_version="1.0.0",
        thumbnail_url="http://localhost:8000/static/thumbs/book_mosaic.jpg"
    )
]

def is_version_compatible(app_ver: str, min_ver: str) -> bool:
    try:
        app_parts = [int(x) for x in app_ver.split(".")]
        min_parts = [int(x) for x in min_ver.split(".")]
        while len(app_parts) < 3: app_parts.append(0)
        while len(min_parts) < 3: min_parts.append(0)
        return app_parts >= min_parts
    except Exception:
        return True

@router.get("/filters", response_model=FilterListResponse, status_code=status.HTTP_200_OK)
async def get_active_filters(
    platform: str = Query(..., regex="^(ios|android)$", description="Target mobile platform"),
    app_version: Optional[str] = Query(None, description="App version of the client")
):
    filtered = []
    for item in ALL_FILTERS:
        # Platform filtering (if we had platform-specific exclusions)
        # e.g., Android-specific filter exclusions
        
        # Version filtering
        if app_version and not is_version_compatible(app_version, item.min_app_version):
            continue
            
        filtered.append(item)
        
    return FilterListResponse(
        status="success",
        data=FilterListData(filters=filtered)
    )
