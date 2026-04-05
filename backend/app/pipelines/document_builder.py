"""
Monta o documento interno a partir de texto bruto (OCR, PDF, etc.).
Centraliza a chamada ao LLM e metadados de confiança.
"""

import logging

from app.schemas.output import InternalDocument
from app.utils.text_utils import normalize_text, truncate_text, extract_language
from app.infra.ollama_client import ollama_client

logger = logging.getLogger(__name__)


def build_structured_document(
    raw_text: str,
    source_type: str,
    ocr_used: bool,
) -> InternalDocument:
    normalized = normalize_text(raw_text)
    language = extract_language(normalized)
    truncated = truncate_text(normalized)

    if len(truncated.strip()) < 10:
        return InternalDocument(
            document_type="unknown",
            source_type=source_type,
            language=language,
            raw_text=normalized,
            structured_data={"note": "Texto insuficiente para estruturação"},
            metadata={
                "confidence": 0.10,
                "pipeline": f"{source_type}_pipeline",
                "ocr_used": ocr_used,
                "warning": "Nenhum texto legível extraído do arquivo",
            },
        )

    result = ollama_client.analyze_document_complete(truncated)

    doc_type = result.get("document_type", "unknown")
    structured = result.get("structured_data", {})
    table = result.get("table", {"headers": [], "rows": []})

    has_error = not structured or structured.get("error")
    confidence = 0.88 if not has_error else 0.50
    if ocr_used:
        confidence = max(0.40, confidence - 0.15)

    return InternalDocument(
        document_type=doc_type,
        source_type=source_type,
        language=language,
        raw_text=normalized,
        structured_data=structured,
        metadata={
            "confidence": confidence,
            "pipeline": f"{source_type}_pipeline",
            "ocr_used": ocr_used,
            "table": table,
        },
    )
