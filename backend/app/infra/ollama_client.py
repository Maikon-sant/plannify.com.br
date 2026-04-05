import json
import logging
from typing import Any, Optional
import requests
from app.core.config import settings

logger = logging.getLogger(__name__)


class OllamaClient:
    def __init__(self) -> None:
        self.base_url = settings.OLLAMA_URL.rstrip("/")
        self.model = settings.OLLAMA_MODEL
        self.timeout = 300  # 5 minutos — LLMs locais em CPU podem ser lentos

    def _post(self, endpoint: str, payload: dict) -> dict:
        url = f"{self.base_url}{endpoint}"
        try:
            response = requests.post(url, json=payload, timeout=self.timeout)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.ConnectionError:
            raise RuntimeError(
                f"Não foi possível conectar ao Ollama em {self.base_url}. "
                "Verifique se o Ollama está rodando."
            )
        except requests.exceptions.Timeout:
            raise RuntimeError("Timeout ao chamar o Ollama. Tente um texto menor.")
        except requests.exceptions.HTTPError as e:
            raise RuntimeError(f"Erro HTTP do Ollama: {e}")

    def generate(self, prompt: str, system: Optional[str] = None) -> str:
        payload: dict[str, Any] = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
        }
        if system:
            payload["system"] = system
        result = self._post("/api/generate", payload)
        return result.get("response", "")

    def process_with_ollama(self, text: str, instruction: str) -> dict:
        """
        Envia texto + instrução para o LLM e retorna um dict estruturado.
        O LLM é instruído a responder exclusivamente com JSON válido.
        """
        system_prompt = (
            "Você é um assistente de extração de dados. "
            "Responda SEMPRE com JSON válido e somente JSON, sem explicações adicionais. "
            "Não use markdown. Não use ```json. Apenas o objeto JSON puro."
        )

        full_prompt = f"{instruction}\n\nTexto para analisar:\n\n{text[:4000]}"

        try:
            raw_response = self.generate(full_prompt, system=system_prompt)
            raw_response = raw_response.strip()

            # Remove marcadores markdown ```json ... ```
            if raw_response.startswith("```"):
                lines = raw_response.split("\n")
                inner = lines[1:] if len(lines) > 1 else lines
                if inner and inner[-1].strip() == "```":
                    inner = inner[:-1]
                raw_response = "\n".join(inner).strip()

            parsed = json.loads(raw_response)

            # Garante que sempre retornamos um dict, não uma lista
            if isinstance(parsed, list):
                return {"items": parsed}
            if not isinstance(parsed, dict):
                return {"value": parsed}
            return parsed

        except json.JSONDecodeError:
            logger.warning("LLM não retornou JSON válido. Usando fallback.")
            return {"raw_llm_response": raw_response, "parse_error": True}
        except Exception as e:
            logger.error(f"Erro ao chamar Ollama: {e}")
            return {"error": str(e)}

    def classify_document(self, text: str) -> str:
        """Classifica o tipo de documento."""
        instruction = (
            'Classifique o tipo deste documento. '
            'Responda com um JSON assim: {"document_type": "invoice"} '
            'Tipos possíveis: invoice, contract, report, email, form, receipt, '
            'meeting_notes, resume, spreadsheet_data, edital, unknown'
        )
        result = self.process_with_ollama(text, instruction)
        return result.get("document_type", "unknown")

    def extract_structured_data(self, text: str, doc_type: str) -> dict:
        """Extrai campos estruturados baseado no tipo de documento."""
        instruction = (
            f'Este é um documento do tipo "{doc_type}". '
            "Extraia os dados relevantes e organize em um JSON estruturado com campos claros. "
            "Inclua todos os campos importantes que encontrar no texto."
        )
        return self.process_with_ollama(text, instruction)

    def analyze_document_complete(self, text: str) -> dict:
        """
        UMA única chamada que retorna tudo: tipo, dados estruturados e tabela.
        Substitui as 3 chamadas separadas (classify + extract + table).
        Retorna: {
            "document_type": "...",
            "structured_data": {...},
            "table": {"headers": [...], "rows": [[...]]}
        }
        """
        system_prompt = (
            "Você é um extrator de dados de documentos. "
            "Responda SOMENTE com JSON puro e válido. Sem markdown. Sem explicações."
        )

        prompt = f"""Analise o texto abaixo e retorne um JSON com EXATAMENTE esta estrutura:

{{
  "document_type": "tipo do documento (ex: invoice, edital, contract, report, receipt, unknown)",
  "structured_data": {{
    "campo1": "valor1",
    "campo2": "valor2"
  }},
  "table": {{
    "headers": ["Coluna1", "Coluna2", "Coluna3"],
    "rows": [
      ["valor1", "valor2", "valor3"]
    ]
  }}
}}

Regras:
- document_type: uma palavra em inglês
- structured_data: todos os campos importantes do documento
- table.headers: nomes de colunas em português, curtos (máx 10 colunas)
- table.rows: cada registro/item encontrado em uma linha separada
- Se houver apenas 1 registro, use 1 linha em rows
- Todos os valores em strings
- NENHUM texto fora do JSON

Texto do documento:
{text}"""

        try:
            raw = self.generate(prompt, system=system_prompt)
            raw = raw.strip()

            if raw.startswith("```"):
                lines = raw.split("\n")
                inner = lines[1:]
                if inner and inner[-1].strip() == "```":
                    inner = inner[:-1]
                raw = "\n".join(inner).strip()

            parsed = json.loads(raw)

            if isinstance(parsed, dict):
                return {
                    "document_type": parsed.get("document_type", "unknown"),
                    "structured_data": parsed.get("structured_data", {}),
                    "table": parsed.get("table", {"headers": [], "rows": []}),
                }

        except json.JSONDecodeError:
            logger.warning("analyze_document_complete: LLM não retornou JSON válido")
        except Exception as e:
            logger.error(f"Erro em analyze_document_complete: {e}")

        return {
            "document_type": "unknown",
            "structured_data": {"raw_llm_response": raw if 'raw' in dir() else ""},
            "table": {"headers": [], "rows": []},
        }

    def extract_as_table(self, text: str, doc_type: str) -> dict:
        """
        Extrai dados do texto em formato tabular (array 2D).
        Inspirado no padrão do conversor: LLM retorna headers + rows prontos para CSV/XLSX.
        Retorna: {"headers": [...], "rows": [[...], [...]]}
        """
        system_prompt = (
            "Você é um extrator de dados tabulares. "
            "Responda SOMENTE com JSON puro e válido, sem markdown, sem explicações."
        )

        prompt = f"""Analise o texto abaixo (tipo de documento: "{doc_type}") e extraia os dados em formato tabular.

Texto:
{text[:3500]}

Instruções obrigatórias:
1. Identifique os campos/colunas mais relevantes deste documento
2. Cada registro/item encontrado deve virar uma linha separada
3. Se houver apenas um registro, retorne uma única linha de dados
4. Retorne APENAS este JSON, sem nada mais:

{{
  "headers": ["NomeColuna1", "NomeColuna2", "NomeColuna3"],
  "rows": [
    ["valor1", "valor2", "valor3"],
    ["valor1", "valor2", "valor3"]
  ]
}}

5. Use nomes de colunas em português, claros e curtos
6. Todos os valores devem ser strings
7. Não inclua colunas desnecessárias como "id" ou "index"
8. Máximo de 10 colunas"""

        try:
            raw = self.generate(prompt, system=system_prompt)
            raw = raw.strip()
            if raw.startswith("```"):
                lines = raw.split("\n")
                inner = lines[1:]
                if inner and inner[-1].strip() == "```":
                    inner = inner[:-1]
                raw = "\n".join(inner).strip()

            parsed = json.loads(raw)

            if isinstance(parsed, dict) and "headers" in parsed and "rows" in parsed:
                return parsed

            # Fallback: tentar extrair de estrutura diferente
            if isinstance(parsed, list) and parsed:
                if isinstance(parsed[0], list):
                    headers = [str(h) for h in parsed[0]]
                    rows = [[str(c) for c in row] for row in parsed[1:]]
                    return {"headers": headers, "rows": rows}

            logger.warning("LLM não retornou formato tabular esperado")
            return {"headers": [], "rows": [], "parse_error": True}

        except json.JSONDecodeError:
            logger.warning("Resposta tabular não é JSON válido")
            return {"headers": [], "rows": [], "parse_error": True}
        except Exception as e:
            logger.error(f"Erro em extract_as_table: {e}")
            return {"headers": [], "rows": [], "error": str(e)}

    def summarize_and_structure(self, text: str) -> dict:
        """Estrutura qualquer texto genérico."""
        instruction = (
            "Analise o texto abaixo e crie um JSON estruturado com: "
            '{"title": "...", "summary": "...", "key_points": [...], "entities": [...], "data": {...}}'
        )
        return self.process_with_ollama(text, instruction)

    def is_available(self) -> bool:
        try:
            response = requests.get(f"{self.base_url}/api/tags", timeout=5)
            return response.status_code == 200
        except Exception:
            return False


ollama_client = OllamaClient()
