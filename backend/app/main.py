import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import OperationalError
import os

from app.core.config import settings
from app.api.v1.router import api_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs("storage/exports", exist_ok=True)
    logger.info("Plannify Backend iniciado")
    logger.info(f"Upload dir: {settings.UPLOAD_DIR}")
    logger.info(f"Ollama URL: {settings.OLLAMA_URL}")
    yield
    logger.info("Plannify Backend encerrado")


app = FastAPI(
    title="Plannify API",
    description="Plataforma de estruturação automática de dados com IA",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.exception_handler(OperationalError)
async def database_unavailable_handler(request: Request, exc: OperationalError) -> JSONResponse:
    """MySQL/XAMPP parado ou DATABASE_URL incorreta — evita 500 genérico sem JSON."""
    logger.error("Erro de conexão com o banco: %s", exc)
    return JSONResponse(
        status_code=503,
        content={
            "detail": (
                "Banco de dados indisponível. Inicie o MySQL no XAMPP "
                "(ou ajuste DATABASE_URL no arquivo .env do backend)."
            )
        },
    )


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "plannify-api", "version": "1.0.0"}
