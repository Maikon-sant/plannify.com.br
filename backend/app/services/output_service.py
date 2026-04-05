import csv
import io
import json
import os
import xml.etree.ElementTree as ET
from typing import Any
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError, BadRequestError
from app.repositories.output_repository import OutputRepository
from app.repositories.job_repository import JobRepository
from app.models.user import User
from app.schemas.output import OutputResponse, ExportResponse


EXPORT_DIR = "storage/exports"


class OutputService:
    def __init__(self, db: Session) -> None:
        self.output_repo = OutputRepository(db)
        self.job_repo = JobRepository(db)

    def get_output(self, job_id: int, user: User) -> OutputResponse:
        job = self.job_repo.get_by_id_and_user(job_id, user.id)
        if not job:
            raise NotFoundError("Job não encontrado")
        output = self.output_repo.get_by_job_id(job_id)
        if not output:
            raise NotFoundError("Output ainda não disponível para este job")
        return OutputResponse.model_validate(output)

    def export(self, job_id: int, fmt: str, user: User) -> ExportResponse:
        job = self.job_repo.get_by_id_and_user(job_id, user.id)
        if not job:
            raise NotFoundError("Job não encontrado")

        output = self.output_repo.get_by_job_id(job_id)
        if not output or not output.structured_json:
            raise NotFoundError("Output ainda não disponível")

        fmt = fmt.lower()
        if fmt not in ("json", "csv", "xml", "xlsx"):
            raise BadRequestError("Formato inválido. Use: json, csv, xml, xlsx")

        data: dict[str, Any] = json.loads(output.structured_json)
        os.makedirs(EXPORT_DIR, exist_ok=True)
        filename = f"job_{job_id}_export.{fmt}"
        file_path = os.path.join(EXPORT_DIR, filename)

        if fmt == "json":
            self._export_json(data, file_path)
        elif fmt == "csv":
            self._export_csv(data, file_path)
        elif fmt == "xml":
            self._export_xml(data, file_path)
        elif fmt == "xlsx":
            self._export_xlsx(data, file_path)

        exported = json.loads(output.exported_formats_json or "[]")
        if fmt not in exported:
            exported.append(fmt)
            self.output_repo.update(output, exported_formats_json=json.dumps(exported))

        return ExportResponse(
            format=fmt,
            filename=filename,
            download_url=f"/api/v1/outputs/download/{filename}",
        )

    def get_export_path(self, filename: str) -> str:
        path = os.path.join(EXPORT_DIR, filename)
        if not os.path.exists(path):
            raise NotFoundError("Arquivo de exportação não encontrado")
        return path

    # ── Exportadores ───────────────────────────────────────────────────────────

    def _export_json(self, data: dict, path: str) -> None:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    def _export_csv(self, data: dict, path: str) -> None:
        """
        Exporta CSV usando o array 2D gerado pelo LLM (padrão conversor):
          metadata.table = {"headers": [...], "rows": [[...], ...]}
        Fallback: achatamento do structured_data.
        UTF-8 BOM para abrir corretamente no Excel.
        """
        headers, rows_data = self._get_table_data(data)

        with open(path, "w", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f, quoting=csv.QUOTE_MINIMAL)
            writer.writerow(headers)
            writer.writerows(rows_data)

    def _export_xml(self, data: dict, path: str) -> None:
        root = ET.Element("documento")
        self._dict_to_xml(data, root)
        tree = ET.ElementTree(root)
        ET.indent(tree, space="  ")
        tree.write(path, encoding="utf-8", xml_declaration=True)

    def _export_xlsx(self, data: dict, path: str) -> None:
        try:
            import openpyxl
            from openpyxl.styles import Font, PatternFill, Alignment

            wb = openpyxl.Workbook()
            ws = wb.active
            ws.title = "Plannify Export"

            headers, rows_data = self._get_table_data(data)

            if not headers:
                ws.append(["Sem dados para exportar"])
                wb.save(path)
                return

            # Cabeçalho estilizado (azul, negrito, branco)
            header_fill = PatternFill("solid", fgColor="1E40AF")
            header_font = Font(bold=True, color="FFFFFF")
            ws.append(headers)
            for cell in ws[1]:
                cell.fill = header_fill
                cell.font = header_font
                cell.alignment = Alignment(horizontal="center")

            # Dados
            for row in rows_data:
                # Garantir que a linha tenha o mesmo número de colunas
                padded = list(row) + [""] * (len(headers) - len(row))
                ws.append(padded[:len(headers)])

            # Ajustar largura das colunas
            for col in ws.columns:
                max_len = max((len(str(cell.value or "")) for cell in col), default=10)
                ws.column_dimensions[col[0].column_letter].width = min(max_len + 4, 60)

            wb.save(path)
        except ImportError:
            raise RuntimeError("openpyxl não instalado")

    # ── Helpers ────────────────────────────────────────────────────────────────

    def _get_table_data(self, data: dict) -> tuple[list[str], list[list[str]]]:
        """
        Retorna (headers, rows) para exportação tabular.
        Prioridade:
          1. metadata.table gerado pelo LLM (padrão conversor — array 2D)
          2. Achatamento do structured_data como fallback
        """
        # 1. Tentar usar o array 2D do LLM
        table = data.get("metadata", {}).get("table", {})
        if isinstance(table, dict):
            headers = table.get("headers", [])
            rows = table.get("rows", [])
            if headers and rows:
                # Normalizar: garantir que todas as linhas são listas de strings
                str_rows = [
                    [str(c) if c is not None else "" for c in row]
                    for row in rows
                    if isinstance(row, list)
                ]
                return [str(h) for h in headers], str_rows

        # 2. Fallback: achatar structured_data
        structured = data.get("structured_data", data)
        flat_rows = self._smart_flatten(structured)
        if not flat_rows:
            return [], []

        all_keys: list[str] = []
        seen: set[str] = set()
        for row in flat_rows:
            for k in row.keys():
                if k not in seen:
                    all_keys.append(k)
                    seen.add(k)

        rows_as_lists = [
            [str(row.get(k, "")) for k in all_keys]
            for row in flat_rows
        ]
        return all_keys, rows_as_lists

    def _smart_flatten(self, data: Any) -> list[dict[str, Any]]:
        """
        Decide a melhor estratégia para transformar o dado em linhas CSV/XLSX.

        - Lista de dicts → cada dict vira uma linha (com achatamento interno)
        - Lista de escalares → coluna única 'valor'
        - Dict com lista de dicts como valor → usa essa lista como linhas
        - Dict plano ou aninhado → uma linha com achatamento recursivo por prefixo
        """
        # Lista de objetos → tabela direta
        if isinstance(data, list):
            rows = []
            for item in data:
                if isinstance(item, dict):
                    rows.append(self._flatten_dict(item))
                else:
                    rows.append({"valor": self._scalar(item)})
            return rows

        if isinstance(data, dict):
            # Verificar se algum valor é uma lista de dicts (tabela embutida)
            for key, val in data.items():
                if (
                    isinstance(val, list)
                    and len(val) > 0
                    and isinstance(val[0], dict)
                ):
                    # Tabela embutida encontrada — usar como linhas principais
                    rows = [self._flatten_dict(item) for item in val]
                    return rows

            # Dict simples/aninhado → uma única linha achatada
            return [self._flatten_dict(data)]

        return [{"valor": self._scalar(data)}]

    def _flatten_dict(
        self, data: Any, prefix: str = "", sep: str = "."
    ) -> dict[str, Any]:
        """
        Achata recursivamente um dict aninhado.
        Ex: {"pessoa": {"nome": "João"}} → {"pessoa.nome": "João"}
        Listas são serializadas como JSON compacto numa célula.
        """
        result: dict[str, Any] = {}
        if isinstance(data, dict):
            for k, v in data.items():
                full_key = f"{prefix}{sep}{k}" if prefix else str(k)
                if isinstance(v, dict):
                    result.update(self._flatten_dict(v, full_key, sep))
                elif isinstance(v, list):
                    # Listas de escalares → juntar com vírgula
                    if all(not isinstance(i, (dict, list)) for i in v):
                        result[full_key] = ", ".join(str(i) for i in v)
                    else:
                        # Listas de objetos → serializar como JSON
                        result[full_key] = json.dumps(v, ensure_ascii=False)
                else:
                    result[full_key] = self._scalar(v)
        else:
            result[prefix or "valor"] = self._scalar(data)
        return result

    def _scalar(self, v: Any) -> Any:
        """Converte valores para tipos aceitos em CSV/XLSX."""
        if v is None:
            return ""
        if isinstance(v, (int, float, bool)):
            return v
        if isinstance(v, (dict, list)):
            return json.dumps(v, ensure_ascii=False)
        return str(v)

    def _dict_to_xml(self, data: Any, parent: ET.Element, tag: str = "item") -> None:
        if isinstance(data, dict):
            for key, value in data.items():
                safe_key = (
                    str(key)
                    .replace(" ", "_")
                    .replace("/", "_")
                    .replace(".", "_")
                )
                if safe_key and not safe_key[0].isdigit():
                    child = ET.SubElement(parent, safe_key)
                else:
                    child = ET.SubElement(parent, f"campo_{safe_key}")
                self._dict_to_xml(value, child, tag)
        elif isinstance(data, list):
            for item in data:
                child = ET.SubElement(parent, tag)
                self._dict_to_xml(item, child, tag)
        else:
            parent.text = str(data) if data is not None else ""
