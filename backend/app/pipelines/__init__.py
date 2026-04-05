"""
Pipelines por tipo de arquivo — cada módulo expõe `run(...)`.
O orquestrador é `ProcessingService` em `app.services.processing_service`.
"""

from app.pipelines import pdf_pipeline, image_pipeline, audio_pipeline, text_pipeline, spreadsheet_pipeline

# Mapa interno: nome do pipeline → função
RUNNERS = {
    "pdf_pipeline": lambda path, ext: pdf_pipeline.run(path),
    "image_pipeline": lambda path, ext: image_pipeline.run(path),
    "audio_pipeline": lambda path, ext: audio_pipeline.run(path),
    "text_pipeline": lambda path, ext: text_pipeline.run(path),
    "spreadsheet_pipeline": lambda path, ext: spreadsheet_pipeline.run(path, ext),
}


def run_pipeline(pipeline_type: str, file_path: str, extension: str):
    runner = RUNNERS.get(pipeline_type)
    if not runner:
        return text_pipeline.run(file_path)
    return runner(file_path, extension)
