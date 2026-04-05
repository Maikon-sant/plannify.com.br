"""Pipeline: planilha CSV/XLSX → resumo textual + estruturação via LLM."""

from app.schemas.output import InternalDocument
from app.utils.text_utils import extract_language
from app.infra.ollama_client import ollama_client


def run(file_path: str, extension: str) -> InternalDocument:
    from app.infra.spreadsheet_parser import parse_spreadsheet, spreadsheet_to_text_summary

    data = parse_spreadsheet(file_path, extension)
    summary_text = spreadsheet_to_text_summary(data)
    doc_type = "spreadsheet_data"
    structured = ollama_client.summarize_and_structure(summary_text)
    structured["raw_table"] = data
    return InternalDocument(
        document_type=doc_type,
        source_type="spreadsheet",
        language=extract_language(summary_text),
        raw_text=summary_text,
        structured_data=structured,
        metadata={"confidence": 0.90, "pipeline": "spreadsheet_pipeline"},
    )
