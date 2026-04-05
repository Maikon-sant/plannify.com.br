import logging
from typing import Optional

logger = logging.getLogger(__name__)


def transcribe_audio(file_path: str, language: Optional[str] = None) -> str:
    """
    Transcreve áudio usando faster-whisper.
    Modelos disponíveis: tiny, base, small, medium, large-v2
    """
    try:
        from faster_whisper import WhisperModel

        model_size = "base"
        logger.info(f"Carregando modelo Whisper '{model_size}'...")
        model = WhisperModel(model_size, device="cpu", compute_type="int8")

        kwargs = {}
        if language:
            kwargs["language"] = language

        logger.info(f"Transcrevendo: {file_path}")
        segments, info = model.transcribe(file_path, **kwargs)

        full_text = " ".join(segment.text.strip() for segment in segments)
        logger.info(f"Transcrição concluída. Idioma detectado: {info.language}")
        return full_text.strip()
    except ImportError:
        logger.error("faster-whisper não está instalado")
        raise RuntimeError("Transcrição não disponível: faster-whisper não instalado")
    except Exception as e:
        logger.error(f"Erro na transcrição: {e}")
        raise RuntimeError(f"Falha na transcrição de áudio: {e}")
