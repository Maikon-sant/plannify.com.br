# Explicação Completa do Projeto Plannify

Este documento explica em detalhes cada parte do sistema construído.

---

## 1. Visão Geral da Arquitetura

O Plannify segue uma arquitetura em camadas bem definida:

```
HTTP Request → Router → Service → Repository → Model (DB)
                  ↓
               Infra (OCR / Whisper / Ollama / Parsers)
```

**Routers** recebem a requisição HTTP e delegam para Services.
**Services** contêm toda a regra de negócio.
**Repositories** isolam o acesso ao banco.
**Infra** contém integrações externas (OCR, áudio, LLM).

---

## 2. Backend — Detalhes

### `app/core/config.py`
Carrega variáveis do `.env` via `pydantic-settings`. Centraliza toda configuração do sistema em um objeto `Settings`.

### `app/core/database.py`
Configura o SQLAlchemy com pool de conexões. Expõe a função `get_db()` como dependency injection para os routers.

### `app/core/security.py`
- `hash_password`: usa bcrypt via passlib para hashear senhas
- `verify_password`: valida senha plain contra hash
- `create_access_token`: gera JWT com expiração
- `decode_access_token`: decodifica e valida JWT

### `app/core/deps.py`
Dependency `get_current_user` extrai o token Bearer, decodifica o JWT, e retorna o usuário atual. Usado em todas as rotas protegidas com `Depends(get_current_user)`.

### `app/models/`
Models SQLAlchemy representando as tabelas do banco:

| Model | Tabela | Descrição |
|-------|--------|-----------|
| `User` | users | Usuários cadastrados |
| `File` | files | Arquivos enviados |
| `Job` | jobs | Processamentos |
| `Template` | templates | Templates de extração |
| `Output` | outputs | Resultados estruturados |

### `app/schemas/`
Schemas Pydantic v2 para validação de entrada e serialização de saída. Usam `model_config = {"from_attributes": True}` para converter models SQLAlchemy diretamente.

### `app/repositories/`
Classes que encapsulam queries ao banco. Cada repositório recebe uma `Session` e expõe métodos como `get_by_id`, `create`, `list_by_user`. Nunca contêm regra de negócio.

### `app/services/`

**`AuthService`**
- `register`: valida e-mail único, hasheia senha, cria usuário, retorna JWT
- `login`: valida credenciais, retorna JWT

**`FileService`**
- `upload`: valida extensão e tamanho, salva o arquivo em disco, calcula checksum SHA-256, detecta categoria, registra no banco

**`ProcessingService`**
- `create_job`: cria job com status `pending`
- `process_job`: executa o pipeline adequado de forma síncrona
- `_pdf_pipeline`: extrai texto com pypdf; se insuficiente, faz OCR página a página
- `_image_pipeline`: OCR direto com pytesseract
- `_audio_pipeline`: transcrição com faster-whisper
- `_spreadsheet_pipeline`: lê com pandas, converte para texto resumido
- `_text_pipeline`: lê arquivo de texto diretamente
- `_build_document`: classifica o documento com Ollama, extrai campos estruturados, monta o `InternalDocument`

**`OutputService`**
- `get_output`: retorna o output de um job
- `export`: converte o JSON estruturado para o formato solicitado (JSON, CSV, XML, XLSX)

### `app/infra/`

**`ollama_client.py`**
- Comunica com o Ollama via HTTP REST
- `generate`: chama `/api/generate` com o prompt
- `process_with_ollama`: instrui o LLM a responder apenas com JSON; trata erros de parse
- `classify_document`: retorna o tipo do documento
- `extract_structured_data`: extrai campos específicos por tipo
- `summarize_and_structure`: estrutura qualquer texto genérico
- `is_available`: verifica se o Ollama está rodando

**`ocr_engine.py`**
- Usa pytesseract para extrair texto de imagens
- Suporta múltiplos idiomas (por + eng)

**`whisper_engine.py`**
- Usa faster-whisper (modelo `base` por padrão) para transcrição de áudio
- Funciona em CPU com compute_type `int8`

**`pdf_parser.py`**
- Extrai texto com pypdf
- Se o texto for insuficiente (< 100 chars), tenta OCR via PyMuPDF ou pytesseract

**`spreadsheet_parser.py`**
- Lê CSV ou XLSX com pandas
- Limpa colunas sem nome
- Retorna estrutura intermediária com colunas, tipos e sample rows

### `app/api/v1/routers/`
Routers FastAPI que apenas recebem requisições, validam com Pydantic e delegam para Services. Nunca contêm lógica de negócio.

---

## 3. Banco de Dados

### Migrações com Alembic

O arquivo `alembic/versions/001_initial_schema.py` cria todas as tabelas de uma vez e insere 5 templates do sistema.

Para rodar:
```bash
alembic upgrade head
```

Para criar uma nova migration após alterar um model:
```bash
alembic revision --autogenerate -m "descricao da mudanca"
alembic upgrade head
```

### Relacionamentos

```
users ←── files ←── jobs ←── outputs
              ↑
           templates (independente)
```

---

## 4. Fluxo de Processamento Completo

```
1. POST /api/v1/files/upload
   → Valida extensão e tamanho
   → Salva arquivo em storage/uploads/
   → Calcula checksum SHA-256
   → Detecta categoria (pdf/image/audio/spreadsheet/text)
   → Registra na tabela files

2. POST /api/v1/jobs/process { file_id: N }
   → Cria job com status "pending"
   → Identifica pipeline pelo category do arquivo
   → Muda status para "processing"
   → Executa pipeline:
      PDF: pypdf → OCR fallback se necessário
      Image: pytesseract
      Audio: faster-whisper
      Spreadsheet: pandas → texto resumido
      Text: leitura direta
   → Normaliza texto (remove artefatos)
   → Envia para Ollama:
      a) classify_document: identifica o tipo
      b) extract_structured_data: extrai campos
   → Monta InternalDocument (JSON padronizado)
   → Salva em outputs
   → Muda status para "completed"

3. GET /api/v1/outputs/{job_id}
   → Retorna normalized_text e structured_json

4. POST /api/v1/outputs/{job_id}/export { format: "csv" }
   → Lê structured_json
   → Converte para o formato solicitado
   → Salva em storage/exports/
   → Retorna URL de download
```

---

## 5. Formato JSON Interno (InternalDocument)

Todo arquivo processado gera este formato padrão:

```json
{
  "document_type": "invoice",
  "source_type": "pdf",
  "language": "pt-BR",
  "raw_text": "Texto extraído e normalizado...",
  "structured_data": {
    "numero": "NF-001",
    "emitente": "Empresa LTDA",
    "valor_total": "1500.00",
    "itens": [...]
  },
  "metadata": {
    "confidence": 0.90,
    "pipeline": "pdf_pipeline",
    "ocr_used": false
  }
}
```

---

## 6. Integração com Ollama

O Ollama é chamado em dois momentos:

1. **Classificação**: identifica o tipo de documento
   - Prompt: "Classifique este documento. Responda com JSON: {"document_type": "..."}"

2. **Extração**: extrai campos baseado no tipo
   - Prompt: "Este é um documento do tipo 'invoice'. Extraia os dados relevantes em JSON estruturado."

**Importante**: o LLM é instruído a responder APENAS com JSON puro, sem markdown. O código trata erros de parse e usa fallback quando o LLM retorna formato inválido.

Para testar se o Ollama está disponível:
```
GET http://localhost:11434/api/tags
```

---

## 7. Frontend — Detalhes

### Estrutura de Rotas (App Router)

```
/               → redireciona para /dashboard ou /login
/login          → formulário de login
/register       → formulário de cadastro
/dashboard      → stats, arquivos e jobs recentes
/upload         → upload wizard (selecionar → enviar → processar → resultado)
/files          → tabela de todos os arquivos
/jobs           → tabela de todos os processamentos
/results/[id]   → visualização de resultado + exportação
/templates      → cards de templates disponíveis
```

### Autenticação no Frontend

- Token JWT salvo no `localStorage` com chave `plannify_token`
- O `axios interceptor` adiciona `Authorization: Bearer <token>` em todas as requisições automaticamente
- Se o servidor retornar 401, o usuário é redirecionado para `/login` e a sessão é limpa
- O layout `/dashboard` verifica autenticação no `useEffect` e redireciona se necessário

### Camada de Serviços

```typescript
// Exemplo de uso
const job = await jobsService.process(fileId);
const output = await outputsService.get(job.id);
await outputsService.download(result.filename);
```

Todos os erros de API são capturados nas pages com `try/catch` e exibidos com `toast.error()` (Sonner).

### Proxy Next.js

O `next.config.mjs` configura um rewrite:
```
/api/* → http://localhost:8000/api/*
```
Isso evita CORS no desenvolvimento e simplifica as chamadas.

---

## 8. Segurança

- Senhas hasheadas com bcrypt (custo 12, gerenciado pelo passlib)
- JWT com expiração configurável (padrão 60 minutos)
- Todas as rotas de dados requerem token válido
- Usuário só acessa seus próprios arquivos/jobs (filtro por `user_id`)
- Arquivos validados por extensão E por tamanho máximo
- Checksums SHA-256 para integridade dos arquivos

---

## 9. Problemas Comuns e Soluções

### "Não foi possível conectar ao Ollama"
→ Verifique se o Ollama está rodando: `ollama serve`
→ Verifique se o modelo está instalado: `ollama list`

### "OCR não disponível"
→ Instale o Tesseract: https://github.com/UB-Mannheim/tesseract/wiki
→ Adicione ao PATH do sistema

### Erro de conexão com MySQL
→ Verifique se o XAMPP MySQL está rodando
→ Confirme usuário/senha no `.env`
→ Confirme que o banco `plannify` existe

### "faster-whisper: modelo não encontrado"
→ Na primeira execução, o modelo é baixado automaticamente (~74MB para `base`)
→ Precisa de conexão com a internet no primeiro uso

### Frontend não carrega
→ Certifique-se de rodar `npm install` antes de `npm run dev`
→ Verifique se o backend está rodando em `:8000`

---

## 10. Como Adicionar um Novo Pipeline

1. Crie a função de extração em `app/infra/`
2. Adicione o mapeamento em `PIPELINE_MAP` no `ProcessingService`
3. Adicione o método `_novo_pipeline` na classe `ProcessingService`
4. Adicione a extensão em `ALLOWED_EXTENSIONS` no `file_utils.py`

---

## 11. Como Adicionar uma Nova Rota

1. Crie o router em `app/api/v1/routers/nova_rota.py`
2. Registre em `app/api/v1/router.py`
3. Crie o service em `app/services/novo_service.py`
4. Crie o repository em `app/repositories/novo_repository.py` (se necessário)

---

## 12. Variáveis de Ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `DATABASE_URL` | `mysql+pymysql://root:@localhost:3306/plannify` | Conexão MySQL |
| `SECRET_KEY` | `change_this_secret` | Chave para JWT (MUDE EM PRODUÇÃO) |
| `ALGORITHM` | `HS256` | Algoritmo JWT |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Expiração do token |
| `OLLAMA_URL` | `http://localhost:11434` | URL do Ollama |
| `OLLAMA_MODEL` | `llama3` | Modelo a usar |
| `UPLOAD_DIR` | `storage/uploads` | Pasta de uploads |
| `MAX_FILE_SIZE_MB` | `25` | Tamanho máximo de upload |
| `CORS_ORIGINS` | `http://localhost:3000` | Origens permitidas (CORS) |
