import logging
import os
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


def _configure_tesseract() -> None:
    """Configura o caminho do Tesseract se definido nas configurações."""
    try:
        import pytesseract
        from app.core.config import settings
        if settings.TESSERACT_CMD:
            pytesseract.pytesseract.tesseract_cmd = settings.TESSERACT_CMD
        elif os.path.exists(r"C:\Users\Maikon\AppData\Local\Programs\Tesseract-OCR\tesseract.exe"):
            pytesseract.pytesseract.tesseract_cmd = r"C:\Users\Maikon\AppData\Local\Programs\Tesseract-OCR\tesseract.exe"
    except Exception:
        pass


def extract_text_with_ocr(file_path: str) -> str:
    """
    Extrai texto de uma imagem usando pytesseract (Tesseract OCR).
    Requer Tesseract instalado no sistema.
    """
    try:
        import pytesseract
        from PIL import Image

        _configure_tesseract()
        image = Image.open(file_path)
        # Melhorar qualidade para OCR
        if image.mode not in ("L", "RGB"):
            image = image.convert("RGB")

        text = pytesseract.image_to_string(image, lang="por+eng")
        return _clean_ocr_text(text)
    except ImportError:
        logger.error("pytesseract ou Pillow não estão instalados")
        raise RuntimeError("OCR não disponível: pytesseract não instalado")
    except Exception as e:
        logger.error(f"Erro no OCR: {e}")
        raise RuntimeError(f"Falha no OCR: {e}")


def _clean_ocr_text(text: str) -> str:
    """Remove artefatos comuns do OCR."""
    lines = text.splitlines()
    cleaned = []
    for line in lines:
        line = line.strip()
        if line:
            cleaned.append(line)
    return "\n".join(cleaned)
