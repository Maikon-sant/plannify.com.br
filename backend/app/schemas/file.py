from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FileResponse(BaseModel):
    id: int
    user_id: int
    original_name: str
    stored_name: str
    mime_type: str
    extension: str
    size_bytes: int
    storage_path: str
    checksum: Optional[str]
    category: str
    created_at: datetime

    model_config = {"from_attributes": True}


class FileListResponse(BaseModel):
    items: list[FileResponse]
    total: int
