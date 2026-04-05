"""Seed initial system templates into the database."""
import json
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from app.core.database import SessionLocal
from app.repositories.template_repository import TemplateRepository

SYSTEM_TEMPLATES = [
    {
        "name": "Invoice Extractor",
        "description": "Extract structured data from invoices (PDF or image)",
        "input_types_json": json.dumps(["pdf", "image"]),
        "output_schema_json": json.dumps({
            "invoice_number": "string",
            "date": "string",
            "vendor": "string",
            "total_amount": "number",
            "items": "array",
        }),
        "extraction_rules_json": json.dumps({
            "instruction": "Extract all invoice data including vendor info, line items, taxes, and totals"
        }),
        "is_system": True,
    },
    {
        "name": "Meeting Transcription Analyzer",
        "description": "Analyze meeting transcriptions and extract action items",
        "input_types_json": json.dumps(["audio", "text"]),
        "output_schema_json": json.dumps({
            "participants": "array",
            "topics_discussed": "array",
            "action_items": "array",
            "decisions": "array",
            "summary": "string",
        }),
        "extraction_rules_json": json.dumps({
            "instruction": "Extract participants, main topics, action items, and decisions from this meeting"
        }),
        "is_system": True,
    },
    {
        "name": "Resume / CV Parser",
        "description": "Extract structured information from resumes and CVs",
        "input_types_json": json.dumps(["pdf", "text", "image"]),
        "output_schema_json": json.dumps({
            "full_name": "string",
            "email": "string",
            "phone": "string",
            "skills": "array",
            "experience": "array",
            "education": "array",
        }),
        "extraction_rules_json": json.dumps({
            "instruction": "Extract candidate name, contact info, skills, work experience, and education"
        }),
        "is_system": True,
    },
    {
        "name": "Spreadsheet Analyzer",
        "description": "Analyze and summarize spreadsheet data",
        "input_types_json": json.dumps(["spreadsheet"]),
        "output_schema_json": json.dumps({
            "columns": "array",
            "row_count": "number",
            "summary": "string",
            "key_insights": "array",
        }),
        "extraction_rules_json": json.dumps({
            "instruction": "Summarize the spreadsheet data and extract key insights"
        }),
        "is_system": True,
    },
    {
        "name": "Generic Document Extractor",
        "description": "Extract structured data from any document type",
        "input_types_json": json.dumps(["pdf", "image", "text", "audio", "spreadsheet"]),
        "output_schema_json": json.dumps({
            "document_type": "string",
            "key_fields": "object",
            "summary": "string",
        }),
        "extraction_rules_json": json.dumps({
            "instruction": "Classify this document and extract all relevant structured information"
        }),
        "is_system": True,
    },
]


def seed():
    db = SessionLocal()
    repo = TemplateRepository(db)
    existing = repo.count()
    if existing > 0:
        print(f"Templates already seeded ({existing} found). Skipping.")
        db.close()
        return

    for tpl in SYSTEM_TEMPLATES:
        repo.create(**tpl)
        print(f"  Created template: {tpl['name']}")

    print(f"\nSeeded {len(SYSTEM_TEMPLATES)} system templates.")
    db.close()


if __name__ == "__main__":
    seed()
