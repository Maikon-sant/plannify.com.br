import re
from typing import Optional


def normalize_text(text: str) -> str:
    """Normaliza texto removendo espaços excessivos e caracteres desnecessários."""
    if not text:
        return ""
    # Normalizar quebras de linha
    text = re.sub(r"\r\n|\r", "\n", text)
    # Remover linhas com apenas espaços
    lines = [line.rstrip() for line in text.splitlines()]
    # Remover excesso de linhas em branco consecutivas
    cleaned_lines = []
    prev_blank = False
    for line in lines:
        if not line:
            if not prev_blank:
                cleaned_lines.append(line)
            prev_blank = True
        else:
            cleaned_lines.append(line)
            prev_blank = False
    return "\n".join(cleaned_lines).strip()


def truncate_text(text: str, max_chars: int = 2500) -> str:
    """
    Trunca texto para envio ao LLM.
    LLMs locais (Ollama/CPU) funcionam melhor com textos menores e focados.
    Estratégia: pega o início (contexto/cabeçalho) + fim (dados importantes).
    """
    if len(text) <= max_chars:
        return text

    # Pega início + fim para capturar cabeçalho e dados principais
    half = max_chars // 2
    inicio = text[:half]
    tail_len = half - 100
    # Evita text[-0:], que em Python retorna a string inteira
    fim = text[-tail_len:] if tail_len > 0 else ""
    return f"{inicio}\n\n[... trecho central omitido ...]\n\n{fim}"


def extract_language(text: str) -> str:
    """Detecta idioma de forma simples (heurística básica)."""
    portuguese_words = {"de", "da", "do", "que", "em", "para", "com", "uma", "um", "por", "são"}
    english_words = {"the", "is", "are", "was", "were", "have", "has", "with", "from", "this"}
    words = set(re.findall(r"\b\w+\b", text.lower()))

    pt_score = len(words & portuguese_words)
    en_score = len(words & english_words)

    if pt_score > en_score:
        return "pt-BR"
    elif en_score > pt_score:
        return "en"
    return "pt-BR"
