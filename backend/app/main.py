from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title="School Net and Property Matcher API",
        version="0.1.0",
        description="Local-network API for the course project.",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    application.include_router(api_router)

    @application.get("/", tags=["system"])
    def root() -> dict[str, str]:
        return {"service": "school-net-property-matcher-api", "docs": "/docs"}

    return application


app = create_app()
