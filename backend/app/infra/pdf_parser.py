import logging
from typing import Tuple

logger = logging.getLogger(__name__)

MIN_MEANINGFUL_CHARS = 50


def extract_text_from_pdf(file_path: str) -> Tuple[str, bool]:
    """
    Extrai texto de um PDF.
    Tenta na ordem: PyMuPDF → pypdf → OCR (requer Tesseract + PyMuPDF).
    Retorna (texto, usou_ocr).
    """
    # 1ª tentativa: PyMuPDF (melhor qualidade, preserva layout)
    text = _extract_with_pymupdf(file_path)
    if len(text.strip()) >= MIN_MEANINGFUL_CHARS:
        logger.info(f"Texto extraído via PyMuPDF: {len(text)} chars")
        return text, False

    # 2ª tentativa: pypdf (fallback)
    text_pypdf = _extract_with_pypdf(file_path)
    if len(text_pypdf.strip()) >= MIN_MEANINGFUL_CHARS:
        logger.info(f"Texto extraído via pypdf: {len(text_pypdf)} chars")
        return text_pypdf, False

    # 3ª tentativa: OCR via PyMuPDF + Tesseract (PDFs escaneados)
    better_text = text if len(text) > len(text_pypdf) else text_pypdf
    logger.info("Texto insuficiente, tentando OCR nas páginas do PDF")

    try:
        ocr_text = _extract_with_ocr_fallback(file_path)
        if len(ocr_text.strip()) >= MIN_MEANINGFUL_CHARS:
            logger.info(f"Texto extraído via OCR: {len(ocr_text)} chars")
            return ocr_text, True
    except Exception as e:
        logger.warning(f"OCR falhou: {e}")

    # Retorna o melhor resultado disponível (mesmo que insuficiente)
    return better_text, False


def _extract_with_pymupdf(file_path: str) -> str:
    """Extração com PyMuPDF — alta qualidade, preserva estrutura."""
    try:
        import fitz  # pymupdf

        doc = fitz.open(file_path)
        pages_text = []
        for page in doc:
            # Extração simples e preservando blocos de texto
            text = page.get_text("text")
            if text.strip():
                pages_text.append(text.strip())
        doc.close()
        return "\n\n".join(pages_text)
    except ImportError:
        logger.debug("PyMuPDF não instalado, tentando pypdf")
        return ""
    except Exception as e:
        logger.warning(f"Erro ao extrair com PyMuPDF: {e}")
        return ""


def _extract_with_pypdf(file_path: str) -> str:
    """Extração com pypdf — fallback."""
    try:
        from pypdf import PdfReader

        reader = PdfReader(file_path)
        pages_text = []
        for page in reader.pages:
            page_text = page.extract_text() or ""
            if page_text.strip():
                pages_text.append(page_text.strip())
        return "\n\n".join(pages_text)
    except Exception as e:
        logger.warning(f"Erro ao extrair com pypdf: {e}")
        return ""


def _extract_with_ocr_fallback(file_path: str) -> str:
    """
    Converte páginas do PDF em imagens e aplica OCR (Tesseract).
    Requer: pymupdf + pytesseract + Tesseract instalado no sistema.
    """
    import fitz  # vai lançar ImportError se não instalado
    from app.infra.ocr_engine import extract_text_with_ocr
    import tempfile
    import os

    doc = fitz.open(file_path)
    texts = []
    with tempfile.TemporaryDirectory() as tmp_dir:
        for page_num, page in enumerate(doc):
            mat = fitz.Matrix(2.0, 2.0)  # 2x zoom para melhor OCR
            pix = page.get_pixmap(matrix=mat)
            img_path = os.path.join(tmp_dir, f"page_{page_num}.png")
            pix.save(img_path)
            try:
                page_text = extract_text_with_ocr(img_path)
                if page_text.strip():
                    texts.append(page_text.strip())
            except Exception as e:
                logger.warning(f"OCR falhou na página {page_num}: {e}")
    doc.close()
    return "\n\n".join(texts)
