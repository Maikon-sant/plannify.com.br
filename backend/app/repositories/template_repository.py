from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from app.models.template import Template


class TemplateRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, template_id: int) -> Optional[Template]:
        return self.db.query(Template).filter(Template.id == template_id).first()

    def list_all(self, skip: int = 0, limit: int = 50) -> Tuple[List[Template], int]:
        query = self.db.query(Template)
        total = query.count()
        items = query.order_by(Template.created_at.desc()).offset(skip).limit(limit).all()
        return items, total

    def list_system(self) -> List[Template]:
        return self.db.query(Template).filter(Template.is_system == True).all()

    def create(self, **kwargs) -> Template:
        template = Template(**kwargs)
        self.db.add(template)
        self.db.commit()
        self.db.refresh(template)
        return template
