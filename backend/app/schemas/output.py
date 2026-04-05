from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class OutputResponse(BaseModel):
    id: int
    job_id: int
    normalized_text: Optional[str]
    structured_json: Optional[str]
    exported_formats_json: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class ExportRequest(BaseModel):
    format: str  # json, csv, xml, xlsx


class ExportResponse(BaseModel):
    format: str
    filename: str
    download_url: str


class InternalDocument(BaseModel):
    document_type: str = "unknown"
    source_type: str = "unknown"
    language: str = "pt-BR"
    raw_text: str = ""
    structured_data: dict[str, Any] = {}
    metadata: dict[str, Any] = {}
