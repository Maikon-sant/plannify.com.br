import re


def clean_text(text: str) -> str:
    """Normalize and clean extracted text."""
    if not text:
        return ""

    # Normalize line endings
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Remove excessive whitespace
    text = re.sub(r" +", " ", text)

    # Remove excessive blank lines (keep max 2)
    text = re.sub(r"\n{3,}", "\n\n", text)

    # Remove non-printable characters (except newlines and tabs)
    text = re.sub(r"[^\x09\x0A\x20-\x7E\x80-\xFF]", "", text)

    return text.strip()


def truncate_text(text: str, max_chars: int = 4000) -> str:
    if len(text) <= max_chars:
        return text
    return text[:max_chars] + f"\n... [truncated, {len(text) - max_chars} chars remaining]"
