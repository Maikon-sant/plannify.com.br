from sqlalchemy.orm import Session
from app.repositories.template_repository import TemplateRepository
from app.schemas.template import TemplateResponse, TemplateListResponse


class TemplateService:
    def __init__(self, db: Session) -> None:
        self.repo = TemplateRepository(db)

    def list_templates(self, skip: int = 0, limit: int = 50) -> TemplateListResponse:
        items, total = self.repo.list_all(skip=skip, limit=limit)
        return TemplateListResponse(
            items=[TemplateResponse.model_validate(t) for t in items],
            total=total,
        )

    def list_system_templates(self) -> TemplateListResponse:
        items = self.repo.list_system()
        return TemplateListResponse(
            items=[TemplateResponse.model_validate(t) for t in items],
            total=len(items),
        )
