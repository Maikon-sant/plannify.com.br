from sqlalchemy import Column, Integer, String, BigInteger, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class File(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    original_name = Column(String(500), nullable=False)
    stored_name = Column(String(500), nullable=False, unique=True)
    mime_type = Column(String(200), nullable=False)
    extension = Column(String(20), nullable=False)
    size_bytes = Column(BigInteger, nullable=False)
    storage_path = Column(String(1000), nullable=False)
    checksum = Column(String(64), nullable=True)
    category = Column(String(50), nullable=False)
    created_at = Column(DateTime, nullable=False, server_default=func.now())

    user = relationship("User", backref="files")

    def __repr__(self) -> str:
        return f"<File id={self.id} name={self.original_name}>"
