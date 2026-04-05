from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from app.models.file import File


class FileRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, file_id: int) -> Optional[File]:
        return self.db.query(File).filter(File.id == file_id).first()

    def get_by_id_and_user(self, file_id: int, user_id: int) -> Optional[File]:
        return (
            self.db.query(File)
            .filter(File.id == file_id, File.user_id == user_id)
            .first()
        )

    def list_by_user(
        self, user_id: int, skip: int = 0, limit: int = 50
    ) -> Tuple[List[File], int]:
        query = self.db.query(File).filter(File.user_id == user_id)
        total = query.count()
        items = query.order_by(File.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def create(self, **kwargs) -> File:
        file = File(**kwargs)
        self.db.add(file)
        self.db.commit()
        self.db.refresh(file)
        return file

    def delete(self, file: File) -> None:
        self.db.delete(file)
        self.db.commit()
