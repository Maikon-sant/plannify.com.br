import os
import shutil
from typing import Tuple, List
from fastapi import UploadFile
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.exceptions import BadRequestError, NotFoundError
from app.repositories.file_repository import FileRepository
from app.models.file import File
from app.models.user import User
from app.schemas.file import FileResponse, FileListResponse
from app.utils.file_utils import (
    get_file_extension,
    get_file_category,
    is_allowed_extension,
    generate_stored_name,
    compute_checksum,
    ensure_upload_dir,
)


class FileService:
    def __init__(self, db: Session) -> None:
        self.repo = FileRepository(db)
        self.upload_dir = settings.UPLOAD_DIR

    async def upload(self, file: UploadFile, user: User) -> FileResponse:
        extension = get_file_extension(file.filename or "")
        if not extension or not is_allowed_extension(extension):
            raise BadRequestError(
                f"Extensão '.{extension}' não permitida. "
                "Formatos aceitos: PDF, imagens, áudio, planilhas e texto."
            )

        # Verificar tamanho
        content = await file.read()
        if len(content) > settings.max_file_size_bytes:
            raise BadRequestError(
                f"Arquivo muito grande. Máximo: {settings.MAX_FILE_SIZE_MB}MB"
            )

        category = get_file_category(extension, file.content_type or "")
        if not category:
            raise BadRequestError("Tipo de arquivo não suportado")

        ensure_upload_dir(self.upload_dir)
        stored_name = generate_stored_name(file.filename or "upload")
        storage_path = os.path.join(self.upload_dir, stored_name)

        with open(storage_path, "wb") as f:
            f.write(content)

        checksum = compute_checksum(storage_path)

        db_file = self.repo.create(
            user_id=user.id,
            original_name=file.filename or stored_name,
            stored_name=stored_name,
            mime_type=file.content_type or "application/octet-stream",
            extension=extension,
            size_bytes=len(content),
            storage_path=storage_path,
            checksum=checksum,
            category=category,
        )
        return FileResponse.model_validate(db_file)

    def list_files(self, user: User, skip: int = 0, limit: int = 50) -> FileListResponse:
        items, total = self.repo.list_by_user(user.id, skip=skip, limit=limit)
        return FileListResponse(
            items=[FileResponse.model_validate(f) for f in items],
            total=total,
        )

    def get_file(self, file_id: int, user: User) -> FileResponse:
        file = self.repo.get_by_id_and_user(file_id, user.id)
        if not file:
            raise NotFoundError("Arquivo não encontrado")
        return FileResponse.model_validate(file)

    def get_file_model(self, file_id: int, user: User) -> File:
        file = self.repo.get_by_id_and_user(file_id, user.id)
        if not file:
            raise NotFoundError("Arquivo não encontrado")
        return file
