import pytest

from app.utils.text_utils import normalize_text, truncate_text


def test_normalize_text_collapses_extra_blank_lines():
    out = normalize_text("linha1\n\n\nlinha2")
    assert "linha1" in out and "linha2" in out


def test_truncate_short_unchanged():
    t = "hello world"
    assert truncate_text(t, max_chars=100) == t


def test_truncate_long_inserts_omission():
    long = "x" * 5000
    out = truncate_text(long, max_chars=200)
    assert "trecho central omitido" in out
    assert len(out) < len(long)
