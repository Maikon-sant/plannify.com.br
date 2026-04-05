# Script para iniciar o frontend do Plannify no Windows
# Execute com: .\start.ps1

Write-Host "Iniciando Plannify Frontend..." -ForegroundColor Cyan

# Verificar node_modules
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependências npm..." -ForegroundColor Yellow
    npm install
}

Write-Host "Iniciando Next.js em http://localhost:3000" -ForegroundColor Green
npm run dev
