from fastapi import APIRouter, Depends, UploadFile, File, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.file import FileResponse, FileListResponse
from app.services.file_service import FileService

router = APIRouter(prefix="/files", tags=["Arquivos"])


@router.post("/upload", response_model=FileResponse, status_code=201)
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Faz upload de um arquivo e o registra no sistema."""
    service = FileService(db)
    return await service.upload(file, current_user)


@router.get("", response_model=FileListResponse)
def list_files(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Lista todos os arquivos do usuário autenticado."""
    service = FileService(db)
    return service.list_files(current_user, skip=skip, limit=limit)


@router.get("/{file_id}", response_model=FileResponse)
def get_file(
    file_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Retorna detalhes de um arquivo específico."""
    service = FileService(db)
    return service.get_file(file_id, current_user)
