from sqlalchemy import Column, Integer, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class Output(Base):
    __tablename__ = "outputs"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    normalized_text = Column(Text, nullable=True)
    structured_json = Column(Text, nullable=True)
    exported_formats_json = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())

    job = relationship("Job", backref="output", uselist=False)

    def __repr__(self) -> str:
        return f"<Output id={self.id} job_id={self.job_id}>"
