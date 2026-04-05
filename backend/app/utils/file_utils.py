import hashlib
import uuid
import os
from pathlib import Path
from typing import Optional

ALLOWED_EXTENSIONS = {
    "pdf": "pdf",
    "jpg": "image",
    "jpeg": "image",
    "png": "image",
    "gif": "image",
    "bmp": "image",
    "tiff": "image",
    "webp": "image",
    "mp3": "audio",
    "wav": "audio",
    "m4a": "audio",
    "ogg": "audio",
    "flac": "audio",
    "xlsx": "spreadsheet",
    "xls": "spreadsheet",
    "csv": "spreadsheet",
    "txt": "text",
    "md": "text",
}

MIME_CATEGORY_MAP = {
    "application/pdf": "pdf",
    "image/jpeg": "image",
    "image/png": "image",
    "image/gif": "image",
    "image/bmp": "image",
    "image/tiff": "image",
    "image/webp": "image",
    "audio/mpeg": "audio",
    "audio/wav": "audio",
    "audio/x-wav": "audio",
    "audio/mp4": "audio",
    "audio/ogg": "audio",
    "audio/flac": "audio",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "spreadsheet",
    "application/vnd.ms-excel": "spreadsheet",
    "text/csv": "spreadsheet",
    "text/plain": "text",
    "text/markdown": "text",
}


def get_file_extension(filename: str) -> str:
    return Path(filename).suffix.lstrip(".").lower()


def get_file_category(extension: str, mime_type: str) -> Optional[str]:
    category = ALLOWED_EXTENSIONS.get(extension.lower())
    if category:
        return category
    return MIME_CATEGORY_MAP.get(mime_type)


def is_allowed_extension(extension: str) -> bool:
    return extension.lower() in ALLOWED_EXTENSIONS


def generate_stored_name(original_name: str) -> str:
    ext = get_file_extension(original_name)
    unique_id = uuid.uuid4().hex
    return f"{unique_id}.{ext}"


def compute_checksum(file_path: str) -> str:
    sha256 = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            sha256.update(chunk)
    return sha256.hexdigest()


def ensure_upload_dir(upload_dir: str) -> None:
    os.makedirs(upload_dir, exist_ok=True)
