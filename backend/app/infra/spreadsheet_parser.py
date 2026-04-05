import json
import logging
from typing import Any

logger = logging.getLogger(__name__)


def parse_spreadsheet(file_path: str, extension: str) -> dict[str, Any]:
    """
    Lê uma planilha (CSV ou XLSX) e retorna estrutura intermediária.
    """
    try:
        import pandas as pd

        if extension.lower() == "csv":
            df = pd.read_csv(file_path, encoding="utf-8", on_bad_lines="skip")
        else:
            df = pd.read_excel(file_path, engine="openpyxl")

        # Limpar colunas sem nome
        df.columns = [
            str(col).strip() if not str(col).startswith("Unnamed") else f"col_{i}"
            for i, col in enumerate(df.columns)
        ]
        df = df.dropna(how="all")

        return {
            "columns": list(df.columns),
            "row_count": len(df),
            "column_count": len(df.columns),
            "sample_rows": df.head(5).fillna("").to_dict(orient="records"),
            "all_rows": df.fillna("").to_dict(orient="records"),
            "dtypes": {col: str(dtype) for col, dtype in df.dtypes.items()},
        }
    except Exception as e:
        logger.error(f"Erro ao parsear planilha: {e}")
        raise RuntimeError(f"Falha ao ler planilha: {e}")


def spreadsheet_to_text_summary(data: dict[str, Any]) -> str:
    """Converte estrutura de planilha para texto legível pelo LLM."""
    lines = [
        f"Planilha com {data['row_count']} linhas e {data['column_count']} colunas.",
        f"Colunas: {', '.join(data['columns'])}",
        "",
        "Primeiras linhas:",
    ]
    for row in data["sample_rows"]:
        lines.append(str(row))
    return "\n".join(lines)
