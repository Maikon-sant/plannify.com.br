# Script para iniciar o backend do Plannify no Windows
# Execute com: .\start.ps1

Write-Host "Iniciando Plannify Backend..." -ForegroundColor Cyan

# Verificar se a venv existe
if (-not (Test-Path "venv\Scripts\activate.ps1")) {
    Write-Host "Criando ambiente virtual..." -ForegroundColor Yellow
    python -m venv venv
}

# Ativar venv
Write-Host "Ativando ambiente virtual..." -ForegroundColor Yellow
& "venv\Scripts\Activate.ps1"

# Instalar dependências
Write-Host "Instalando dependências..." -ForegroundColor Yellow
pip install -r requirements.txt -q

# Verificar .env
if (-not (Test-Path ".env")) {
    Write-Host "Criando .env a partir do .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "ATENÇÃO: Configure o arquivo .env antes de continuar!" -ForegroundColor Red
    exit 1
}

# Rodar migrações
Write-Host "Rodando migrações do banco..." -ForegroundColor Yellow
alembic upgrade head

# Iniciar servidor
Write-Host "Iniciando servidor FastAPI em http://localhost:8000" -ForegroundColor Green
Write-Host "Documentação: http://localhost:8000/docs" -ForegroundColor Green
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
