# Plannify — Frontend

Interface web construída com **Next.js 14**, TypeScript, Tailwind CSS e App Router.

---

## Pré-requisitos

- Node.js 18+
- npm ou yarn
- Backend Plannify (FastAPI) rodando — por padrão o proxy aponta para `http://127.0.0.1:8001` (ajuste `BACKEND_URL` no `.env` se usar outra porta)

---

## 1. Instalar dependências

```bash
cd frontend
npm install
```

---

## 2. Rodar em desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em: http://localhost:3000

As chamadas para `/api/v1/*` são encaminhadas pelo Next para o backend (`BACKEND_URL` no `.env`, padrão `http://127.0.0.1:8001`). Opcionalmente defina `NEXT_PUBLIC_API_URL` para chamar o FastAPI direto (exige CORS no backend).

Copie `.env.example` para `.env.local` se precisar mudar a porta do backend.

---

## 3. Build de produção

```bash
npm run build
npm start
```

---

## Estrutura

```
frontend/src/
  app/
    (auth)/login        # Página de login
    (auth)/register     # Página de cadastro
    (dashboard)/        # Layout com sidebar
      dashboard/        # Dashboard com estatísticas
      upload/           # Upload e processamento
      files/            # Listagem de arquivos
      jobs/             # Listagem de processamentos
      results/[jobId]/  # Visualização de resultados
      templates/        # Templates do sistema
  components/
    layout/             # Sidebar, Navbar
    shared/             # Componentes reutilizáveis
  services/             # Camada de API (axios)
  hooks/                # React hooks
  types/                # TypeScript types
  lib/                  # Utilitários e configuração axios
```
