"""Pipeline: arquivo de texto plano."""

from app.schemas.output import InternalDocument
from app.pipelines.document_builder import build_structured_document


def run(file_path: str) -> InternalDocument:
    with open(file_path, "r", encoding="utf-8", errors="replace") as f:
        raw_text = f.read()
    return build_structured_document(raw_text, "text", ocr_used=False)
