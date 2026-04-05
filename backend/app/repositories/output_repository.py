from typing import Optional
from sqlalchemy.orm import Session
from app.models.output import Output


class OutputRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_job_id(self, job_id: int) -> Optional[Output]:
        return self.db.query(Output).filter(Output.job_id == job_id).first()

    def create(
        self,
        job_id: int,
        normalized_text: Optional[str] = None,
        structured_json: Optional[str] = None,
        exported_formats_json: Optional[str] = None,
    ) -> Output:
        output = Output(
            job_id=job_id,
            normalized_text=normalized_text,
            structured_json=structured_json,
            exported_formats_json=exported_formats_json,
        )
        self.db.add(output)
        self.db.commit()
        self.db.refresh(output)
        return output

    def update(self, output: Output, **kwargs) -> Output:
        for key, value in kwargs.items():
            setattr(output, key, value)
        self.db.commit()
        self.db.refresh(output)
        return output
