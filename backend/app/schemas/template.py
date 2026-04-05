from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TemplateResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    input_types_json: Optional[str]
    output_schema_json: Optional[str]
    extraction_rules_json: Optional[str]
    is_system: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TemplateListResponse(BaseModel):
    items: list[TemplateResponse]
    total: int
