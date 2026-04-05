from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.template import TemplateResponse, TemplateListResponse
from app.services.template_service import TemplateService

router = APIRouter(prefix="/templates", tags=["Templates"])


@router.get("", response_model=TemplateListResponse)
def list_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Lista todos os templates disponíveis."""
    service = TemplateService(db)
    return service.list_templates(skip=skip, limit=limit)


@router.get("/system", response_model=TemplateListResponse)
def list_system_templates(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Lista templates do sistema."""
    service = TemplateService(db)
    return service.list_system_templates()
