# Plannify — Backend

API REST construída com **FastAPI**, SQLAlchemy 2.0 e integração com Ollama para processamento de dados com IA local.

---

## Pré-requisitos

- Python 3.11+
- MySQL do XAMPP rodando na porta 3306
- Tesseract OCR instalado (para processar imagens/PDFs escaneados)
- Ollama rodando localmente com um modelo instalado

---

## 1. Configurar o Banco no XAMPP

1. Inicie o XAMPP e ative o **MySQL**
2. Acesse o phpMyAdmin: http://localhost/phpmyadmin
3. Clique em **Novo** no painel esquerdo
4. Nome do banco: `plannify`
5. Collation: `utf8mb4_unicode_ci`
6. Clique em **Criar**

---

## 2. Criar o ambiente virtual e instalar dependências

```bash
cd backend
python -m venv venv
venv\Scripts\activate       # Windows
pip install -r requirements.txt
```

---

## 3. Configurar o .env

```bash
copy .env.example .env
```

Edite o `.env` com seus dados. Para XAMPP com usuário `root` e senha vazia:

```
DATABASE_URL=mysql+pymysql://root:@localhost:3306/plannify
SECRET_KEY=coloque_uma_chave_secreta_longa_aqui
OLLAMA_MODEL=llama3
```

---

## 4. Rodar as migrações (Alembic)

```bash
cd backend
venv\Scripts\activate
alembic upgrade head
```

Isso criará todas as tabelas no banco `plannify`.

---

## 5. Iniciar o servidor

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

A API estará disponível em: http://localhost:8000

Documentação interativa: http://localhost:8000/docs

---

## 6. Testes automatizados (pytest)

Na pasta `backend`:

```bash
venv\Scripts\activate
pip install -r requirements.txt
python -m pytest tests -q
```

Cobre exportações (CSV/XML/XLSX), utilitários de texto e registro dos pipelines.

---

## 7. Instalar Tesseract OCR no Windows

1. Baixe em: https://github.com/UB-Mannheim/tesseract/wiki
2. Instale normalmente (anote o caminho de instalação)
3. Adicione ao PATH do sistema: `C:\Program Files\Tesseract-OCR`
4. Verifique: `tesseract --version`

Caso precise apontar o caminho manualmente, adicione ao `.env`:
```
TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe
```
E em `app/infra/ocr_engine.py`, adicione:
```python
pytesseract.pytesseract.tesseract_cmd = os.environ.get("TESSERACT_CMD", "tesseract")
```

---

## Estrutura

```
backend/
  app/
    api/v1/routers/     # Rotas HTTP (auth, files, jobs, outputs, templates)
    core/               # Config, DB, segurança, deps
    models/             # Modelos SQLAlchemy
    schemas/            # Schemas Pydantic v2
    repositories/       # Acesso ao banco
    services/           # Regras de negócio
    pipelines/          # Pipelines por tipo (PDF, imagem, áudio, etc.)
    infra/              # OCR, Whisper, Ollama, parsers
    utils/              # Helpers
  alembic/              # Migrações
  storage/              # Arquivos enviados e exportados
  tests/                # Testes
```

---

## Endpoints principais

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | /api/v1/auth/register | Cadastro |
| POST | /api/v1/auth/login | Login |
| GET  | /api/v1/auth/me | Perfil |
| POST | /api/v1/files/upload | Upload de arquivo |
| GET  | /api/v1/files | Listar arquivos |
| POST | /api/v1/jobs/process | Processar arquivo |
| GET  | /api/v1/jobs | Listar jobs |
| GET  | /api/v1/outputs/{job_id} | Ver output |
| POST | /api/v1/outputs/{job_id}/export | Exportar |
| GET  | /api/v1/dashboard | Estatísticas |
| GET  | /api/v1/templates | Templates |
