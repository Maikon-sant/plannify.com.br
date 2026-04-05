from fastapi import APIRouter
from app.api.v1.routers import auth, files, jobs, outputs, templates, dashboard

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(files.router)
api_router.include_router(jobs.router)
api_router.include_router(outputs.router)
api_router.include_router(templates.router)
api_router.include_router(dashboard.router)
