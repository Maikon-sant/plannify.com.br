"""Pipeline: imagem → OCR → documento estruturado."""

from app.schemas.output import InternalDocument
from app.pipelines.document_builder import build_structured_document


def run(file_path: str) -> InternalDocument:
    from app.infra.ocr_engine import extract_text_with_ocr

    raw_text = extract_text_with_ocr(file_path)
    return build_structured_document(raw_text, "image", ocr_used=True)
