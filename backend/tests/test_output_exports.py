"""Testes de conversão JSON interno → CSV, XML, XLSX (sem banco)."""

import json
import xml.etree.ElementTree as ET
from pathlib import Path
from unittest.mock import MagicMock

import pytest

from app.services.output_service import OutputService


@pytest.fixture
def output_service() -> OutputService:
    return OutputService(MagicMock())


def test_get_table_data_prefers_metadata_table(
    output_service: OutputService, sample_internal_document_dict: dict
):
    headers, rows = output_service._get_table_data(sample_internal_document_dict)
    assert headers == ["Item", "Valor"]
    assert rows == [["Serviço A", "50"], ["Serviço B", "50"]]


def test_export_csv_utf8_bom(
    output_service: OutputService, sample_internal_document_dict: dict, tmp_path: Path
):
    path = tmp_path / "out.csv"
    output_service._export_csv(sample_internal_document_dict, str(path))
    raw = path.read_bytes()
    assert raw.startswith(b"\xef\xbb\xbf")
    text = raw.decode("utf-8-sig")
    assert "Item" in text
    assert "Serviço A" in text


def test_export_json_roundtrip(output_service: OutputService, sample_internal_document_dict: dict, tmp_path: Path):
    path = tmp_path / "out.json"
    output_service._export_json(sample_internal_document_dict, str(path))
    loaded = json.loads(path.read_text(encoding="utf-8"))
    assert loaded["document_type"] == "invoice"


def test_export_xml_well_formed(output_service: OutputService, sample_internal_document_dict: dict, tmp_path: Path):
    path = tmp_path / "out.xml"
    output_service._export_xml(sample_internal_document_dict, str(path))
    tree = ET.parse(path)
    root = tree.getroot()
    assert root.tag == "documento"


def test_export_xlsx_creates_file(output_service: OutputService, sample_internal_document_dict: dict, tmp_path: Path):
    path = tmp_path / "out.xlsx"
    output_service._export_xlsx(sample_internal_document_dict, str(path))
    assert path.exists()
    assert path.stat().st_size > 0


def test_smart_flatten_list_of_dicts(output_service: OutputService):
    data = {"structured_data": [{"nome": "A", "qtd": 1}, {"nome": "B", "qtd": 2}]}
    h, rows = output_service._get_table_data(data)
    assert "nome" in h
    assert len(rows) == 2
