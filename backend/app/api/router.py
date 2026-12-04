from fastapi import APIRouter

from .routes.admin import router as admin_router
from .routes.auth import router as auth_router
from .routes.catalog import router as catalog_router
from .routes.health import router as health_router
from .routes.parent import router as parent_router
from .routes.reference import router as reference_router

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health_router)
api_router.include_router(auth_router)
api_router.include_router(catalog_router)
api_router.include_router(reference_router)
api_router.include_router(parent_router)
api_router.include_router(admin_router)
