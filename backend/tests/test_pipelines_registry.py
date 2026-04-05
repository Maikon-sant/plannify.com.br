"""Smoke: registro de pipelines importa sem erro."""

from app.pipelines import RUNNERS, run_pipeline


def test_all_pipeline_keys_registered():
    expected = {
        "pdf_pipeline",
        "image_pipeline",
        "audio_pipeline",
        "text_pipeline",
        "spreadsheet_pipeline",
    }
    assert set(RUNNERS.keys()) == expected


def test_run_pipeline_unknown_falls_back_to_text():
    """Tipo desconhecido deve usar texto como fallback."""
    from unittest.mock import patch, MagicMock

    with patch("app.pipelines.text_pipeline.run") as mock_run:
        mock_run.return_value = MagicMock()
        run_pipeline("unknown_pipeline", "/tmp/x.txt", ".txt")
        mock_run.assert_called_once_with("/tmp/x.txt")
