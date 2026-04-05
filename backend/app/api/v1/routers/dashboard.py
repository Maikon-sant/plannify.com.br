from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.repositories.file_repository import FileRepository
from app.repositories.job_repository import JobRepository

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


class DashboardStats(BaseModel):
    total_files: int
    total_jobs: int
    completed_jobs: int
    failed_jobs: int
    pending_jobs: int
    recent_files: list
    recent_jobs: list


@router.get("", response_model=DashboardStats)
def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retorna estatísticas do dashboard do usuário."""
    file_repo = FileRepository(db)
    job_repo = JobRepository(db)

    files, total_files = file_repo.list_by_user(current_user.id, skip=0, limit=5)
    jobs, total_jobs = job_repo.list_by_user(current_user.id, skip=0, limit=5)

    all_jobs, _ = job_repo.list_by_user(current_user.id, skip=0, limit=1000)
    completed = sum(1 for j in all_jobs if j.status == "completed")
    failed = sum(1 for j in all_jobs if j.status == "failed")
    pending = sum(1 for j in all_jobs if j.status in ("pending", "processing"))

    from app.schemas.file import FileResponse
    from app.schemas.job import JobResponse

    return DashboardStats(
        total_files=total_files,
        total_jobs=total_jobs,
        completed_jobs=completed,
        failed_jobs=failed,
        pending_jobs=pending,
        recent_files=[FileResponse.model_validate(f).model_dump() for f in files[:5]],
        recent_jobs=[JobResponse.model_validate(j).model_dump() for j in jobs[:5]],
    )
