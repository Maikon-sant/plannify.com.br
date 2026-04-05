"""Pipeline: PDF → texto (PyMuPDF/pypdf + OCR se necessário) → documento estruturado."""

from app.schemas.output import InternalDocument
from app.pipelines.document_builder import build_structured_document


def run(file_path: str) -> InternalDocument:
    from app.infra.pdf_parser import extract_text_from_pdf

    raw_text, used_ocr = extract_text_from_pdf(file_path)
    return build_structured_document(raw_text, "pdf", used_ocr)
