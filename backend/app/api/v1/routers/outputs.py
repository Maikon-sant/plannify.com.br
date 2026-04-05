from fastapi import APIRouter, Depends, Query
from fastapi.responses import FileResponse as FastAPIFileResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.output import OutputResponse, ExportRequest, ExportResponse
from app.services.output_service import OutputService

router = APIRouter(prefix="/outputs", tags=["Outputs"])


@router.get("/{job_id}", response_model=OutputResponse)
def get_output(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retorna o output estruturado de um job."""
    service = OutputService(db)
    return service.get_output(job_id, current_user)


@router.post("/{job_id}/export", response_model=ExportResponse)
def export_output(
    job_id: int,
    data: ExportRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Exporta o output de um job no formato desejado."""
    service = OutputService(db)
    return service.export(job_id, data.format, current_user)


@router.get("/download/{filename}")
def download_export(
    filename: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Faz download de um arquivo exportado."""
    service = OutputService(db)
    path = service.get_export_path(filename)
    return FastAPIFileResponse(
        path=path,
        filename=filename,
        media_type="application/octet-stream",
    )
