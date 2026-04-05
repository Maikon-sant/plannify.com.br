from fastapi import APIRouter, Depends, Query, BackgroundTasks
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.job import JobCreate, JobResponse, JobListResponse
from app.services.processing_service import ProcessingService

router = APIRouter(prefix="/jobs", tags=["Processamento"])


@router.post("/process", response_model=JobResponse, status_code=201)
def process_file(
    data: JobCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Cria um job e processa o arquivo de forma síncrona.
    O processamento retorna quando concluído (ou falho).
    """
    service = ProcessingService(db)
    job = service.create_job(data.file_id, current_user)
    return service.process_job(job.id, current_user)


@router.get("", response_model=JobListResponse)
def list_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Lista todos os jobs do usuário autenticado."""
    service = ProcessingService(db)
    return service.list_jobs(current_user, skip=skip, limit=limit)


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retorna detalhes de um job específico."""
    service = ProcessingService(db)
    return service.get_job(job_id, current_user)
