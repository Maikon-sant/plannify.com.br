"""Pipeline: áudio → transcrição (Whisper) → documento estruturado."""

from app.schemas.output import InternalDocument
from app.pipelines.document_builder import build_structured_document


def run(file_path: str) -> InternalDocument:
    from app.infra.whisper_engine import transcribe_audio

    raw_text = transcribe_audio(file_path)
    return build_structured_document(raw_text, "audio", ocr_used=False)
