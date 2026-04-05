from typing import Optional, List, Tuple
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.job import Job


class JobRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, job_id: int) -> Optional[Job]:
        return self.db.query(Job).filter(Job.id == job_id).first()

    def get_by_id_and_user(self, job_id: int, user_id: int) -> Optional[Job]:
        return (
            self.db.query(Job)
            .filter(Job.id == job_id, Job.user_id == user_id)
            .first()
        )

    def list_by_user(
        self, user_id: int, skip: int = 0, limit: int = 50
    ) -> Tuple[List[Job], int]:
        query = self.db.query(Job).filter(Job.user_id == user_id)
        total = query.count()
        items = query.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def create(self, user_id: int, file_id: int, pipeline_type: str) -> Job:
        job = Job(
            user_id=user_id,
            file_id=file_id,
            pipeline_type=pipeline_type,
            status="pending",
        )
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job

    def update_status(
        self,
        job: Job,
        status: str,
        error_message: Optional[str] = None,
        confidence_score: Optional[float] = None,
        started_at: Optional[datetime] = None,
        finished_at: Optional[datetime] = None,
    ) -> Job:
        job.status = status
        if error_message is not None:
            job.error_message = error_message
        if confidence_score is not None:
            job.confidence_score = confidence_score
        if started_at is not None:
            job.started_at = started_at
        if finished_at is not None:
            job.finished_at = finished_at
        self.db.commit()
        self.db.refresh(job)
        return job
