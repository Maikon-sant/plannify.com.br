import json
import logging
from datetime import datetime
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError, BadRequestError
from app.repositories.file_repository import FileRepository
from app.repositories.job_repository import JobRepository
from app.repositories.output_repository import OutputRepository
from app.models.user import User
from app.schemas.job import JobResponse
from app.utils.text_utils import normalize_text
from app.pipelines import run_pipeline

logger = logging.getLogger(__name__)


PIPELINE_MAP = {
    "pdf": "pdf_pipeline",
    "image": "image_pipeline",
    "audio": "audio_pipeline",
    "spreadsheet": "spreadsheet_pipeline",
    "text": "text_pipeline",
}


class ProcessingService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.file_repo = FileRepository(db)
        self.job_repo = JobRepository(db)
        self.output_repo = OutputRepository(db)

    def create_job(self, file_id: int, user: User) -> JobResponse:
        file = self.file_repo.get_by_id_and_user(file_id, user.id)
        if not file:
            raise NotFoundError("Arquivo não encontrado")

        pipeline_type = PIPELINE_MAP.get(file.category, "text_pipeline")
        job = self.job_repo.create(
            user_id=user.id,
            file_id=file_id,
            pipeline_type=pipeline_type,
        )
        return JobResponse.model_validate(job)

    def process_job(self, job_id: int, user: User) -> JobResponse:
        job = self.job_repo.get_by_id_and_user(job_id, user.id)
        if not job:
            raise NotFoundError("Job não encontrado")

        if job.status in ("processing", "completed"):
            raise BadRequestError(f"Job já está com status '{job.status}'")

        file = self.file_repo.get_by_id(job.file_id)
        if not file:
            raise NotFoundError("Arquivo do job não encontrado")

        self.job_repo.update_status(job, "processing", started_at=datetime.utcnow())

        try:
            doc = run_pipeline(job.pipeline_type, file.storage_path, file.extension)
            normalized = normalize_text(doc.raw_text)
            structured_json_str = json.dumps(doc.model_dump(), ensure_ascii=False, indent=2)

            existing_output = self.output_repo.get_by_job_id(job.id)
            if existing_output:
                self.output_repo.update(
                    existing_output,
                    normalized_text=normalized,
                    structured_json=structured_json_str,
                )
            else:
                self.output_repo.create(
                    job_id=job.id,
                    normalized_text=normalized,
                    structured_json=structured_json_str,
                )

            confidence = doc.metadata.get("confidence", 0.85)
            self.job_repo.update_status(
                job,
                "completed",
                confidence_score=float(confidence),
                finished_at=datetime.utcnow(),
            )
        except Exception as e:
            logger.exception("Falha no job %s (pipeline=%s)", job_id, job.pipeline_type)
            self.job_repo.update_status(
                job,
                "failed",
                error_message=str(e),
                finished_at=datetime.utcnow(),
            )

        self.db.refresh(job)
        return JobResponse.model_validate(job)

    def list_jobs(self, user: User, skip: int = 0, limit: int = 50):
        from app.schemas.job import JobListResponse
        items, total = self.job_repo.list_by_user(user.id, skip=skip, limit=limit)
        from app.schemas.job import JobResponse
        return JobListResponse(
            items=[JobResponse.model_validate(j) for j in items],
            total=total,
        )

    def get_job(self, job_id: int, user: User) -> JobResponse:
        job = self.job_repo.get_by_id_and_user(job_id, user.id)
        if not job:
            raise NotFoundError("Job não encontrado")
        return JobResponse.model_validate(job)
