# Plannify

**Plataforma de estruturação automática de dados com IA local.**

Transforma arquivos desorganizados (PDF, imagens, áudio, planilhas, texto) em dados estruturados usando OCR, transcrição de áudio e LLM local via Ollama.

---

## Visão Geral

```
[Usuário] → [Upload de arquivo]
               ↓
        [Detecção de categoria]
               ↓
     [Pipeline determinístico]
        PDF → pypdf + OCR
        Imagem → pytesseract
        Áudio → faster-whisper
        Planilha → pandas
        Texto → leitura direta
               ↓
     [Normalização do texto]
               ↓
     [LLM (Ollama) → JSON estruturado]
               ↓
     [Armazenamento no banco]
               ↓
     [Exportação: JSON / CSV / XML / XLSX]
```

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| Backend API | FastAPI + Pydantic v2 |
| Banco de dados | MySQL (XAMPP) + SQLAlchemy 2.0 |
| Migrações | Alembic |
| Autenticação | JWT (python-jose + bcrypt) |
| OCR | Tesseract + pytesseract |
| Transcrição | faster-whisper |
| IA Estruturação | Ollama (llama3 ou outro) |
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| HTTP Client | Axios |
| Formulários | react-hook-form + zod |

---

## Requisitos do Sistema

- **Windows** com XAMPP instalado
- **Python 3.11+**
- **Node.js 18+**
- **Tesseract OCR** instalado
- **Ollama** rodando localmente com modelo instalado

---

## Setup Rápido (Windows + XAMPP)

### 1. Preparar o banco

1. Abra o XAMPP e inicie o MySQL
2. Acesse http://localhost/phpmyadmin
3. Crie o banco: `plannify` (utf8mb4_unicode_ci)

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edite o .env com seus dados
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Ollama

```bash
# Certifique-se de que o Ollama está rodando
ollama serve
ollama pull llama3
```

---

## Acesso

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Docs (Swagger) | http://localhost:8000/docs |
| phpMyAdmin | http://localhost/phpmyadmin |

---

## Estrutura do Projeto

```
plannify/
  backend/
    app/
      api/v1/routers/     # Endpoints HTTP
      core/               # Config, DB, segurança
      models/             # SQLAlchemy models
      schemas/            # Pydantic schemas
      repositories/       # Acesso ao banco
      services/           # Regras de negócio
      infra/              # OCR, Whisper, Ollama, parsers
      utils/              # Helpers
    alembic/              # Migrações do banco
    storage/              # Uploads e exports
    tests/
    requirements.txt
    .env.example
  frontend/
    src/
      app/                # App Router (Next.js)
      components/         # UI components
      services/           # Camada de API
      hooks/              # React hooks
      types/              # TypeScript types
      lib/                # Utils e axios config
  README.md
```

---

## Funcionalidades

- [x] Cadastro e login com JWT
- [x] Upload de arquivos (PDF, imagens, áudio, planilhas, texto)
- [x] Processamento com pipeline dedicado por tipo
- [x] OCR para imagens e PDFs escaneados
- [x] Transcrição de áudio com faster-whisper
- [x] Estruturação de dados com Ollama (LLM local)
- [x] Exportação em JSON, CSV, XML e XLSX
- [x] Dashboard com estatísticas
- [x] Templates de extração pré-definidos
- [x] Interface SaaS moderna e responsiva

---

## Próximos Passos

- [ ] Processamento assíncrono com Celery ou BackgroundTasks
- [ ] Suporte a múltiplos modelos Ollama configuráveis por job
- [ ] Upload em lote
- [ ] Histórico de versões de output
- [ ] API keys para integração externa
- [ ] Planos e limites de uso
- [ ] Docker Compose para deploy em produção
