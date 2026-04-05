"""Fixtures compartilhadas."""

import pytest


@pytest.fixture
def sample_internal_document_dict() -> dict:
    """JSON interno típico após processamento (com tabela LLM)."""
    return {
        "document_type": "invoice",
        "source_type": "pdf",
        "language": "pt-BR",
        "raw_text": "NF-e 123",
        "structured_data": {"total": "100.00"},
        "metadata": {
            "confidence": 0.9,
            "pipeline": "pdf_pipeline",
            "ocr_used": False,
            "table": {
                "headers": ["Item", "Valor"],
                "rows": [["Serviço A", "50"], ["Serviço B", "50"]],
            },
        },
    }
