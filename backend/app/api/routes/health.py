from datetime import UTC, datetime

from fastapi import APIRouter
from pydantic import BaseModel

from app.config import get_settings

router = APIRouter(tags=["system"])


class HealthResponse(BaseModel):
    status: str
    environment: str
    timestamp: datetime


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    """Liveness endpoint that intentionally does not require a database connection."""

    return HealthResponse(
        status="ok",
        environment=get_settings().app_env,
        timestamp=datetime.now(UTC),
    )
