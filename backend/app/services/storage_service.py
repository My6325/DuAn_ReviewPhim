import json
import os
import time
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
from uuid import UUID, uuid4

import httpx

from app.config import settings


ALLOWED_AVATAR_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


class AvatarUploadError(ValueError):
    pass


# region agent log
def _agent_debug_log(message: str, data: dict, hypothesis_id: str) -> None:
    payload = {
        "sessionId": "0c7339",
        "runId": "avatar-upload-initial",
        "hypothesisId": hypothesis_id,
        "location": "backend/app/services/storage_service.py",
        "message": message,
        "data": data,
        "timestamp": int(time.time() * 1000),
    }
    log_path = Path(__file__).resolve().parents[3] / "debug-0c7339.log"
    with log_path.open("a", encoding="utf-8") as log_file:
        log_file.write(json.dumps(payload, ensure_ascii=False) + "\n")
# endregion


def _validate_storage_config() -> None:
    # region agent log
    _agent_debug_log(
        "validating Supabase storage config",
        {
            "pid": os.getpid(),
            "cwd": os.getcwd(),
            "hasSupabaseUrl": bool(settings.SUPABASE_URL),
            "supabaseUrlLength": len(settings.SUPABASE_URL),
            "hasServiceRoleKey": bool(settings.SUPABASE_SERVICE_ROLE_KEY),
            "serviceRoleKeyLength": len(settings.SUPABASE_SERVICE_ROLE_KEY),
            "bucket": settings.SUPABASE_AVATAR_BUCKET,
        },
        "H1,H2",
    )
    # endregion
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
        raise AvatarUploadError("Supabase Storage is not configured")


def _avatar_extension(filename: str | None, content_type: str | None) -> str:
    if content_type not in ALLOWED_AVATAR_TYPES:
        raise AvatarUploadError("Avatar must be a JPG, PNG, or WebP image")

    file_extension = Path(filename or "").suffix.lower()
    return file_extension if file_extension in ALLOWED_AVATAR_TYPES.values() else ALLOWED_AVATAR_TYPES[content_type]


def _avatar_path(user_id: UUID, filename: str | None, content_type: str | None) -> str:
    extension = _avatar_extension(filename, content_type)
    return f"{user_id}/{uuid4().hex}{extension}"


def _supabase_project_url() -> str:
    parsed_url = urlsplit(settings.SUPABASE_URL.strip())
    return urlunsplit((parsed_url.scheme, parsed_url.netloc, "", "", "")).rstrip("/")


async def upload_avatar_to_supabase(
    *,
    user_id: UUID,
    content: bytes,
    filename: str | None,
    content_type: str | None,
) -> str:
    _validate_storage_config()

    if not content:
        raise AvatarUploadError("Avatar file is empty")

    max_size = settings.MAX_AVATAR_SIZE_MB * 1024 * 1024
    if len(content) > max_size:
        raise AvatarUploadError(f"Avatar file must be {settings.MAX_AVATAR_SIZE_MB} MB or smaller")

    object_path = _avatar_path(user_id, filename, content_type)
    supabase_url = _supabase_project_url()
    bucket = settings.SUPABASE_AVATAR_BUCKET
    upload_url = f"{supabase_url}/storage/v1/object/{bucket}/{object_path}"
    # region agent log
    _agent_debug_log(
        "prepared Supabase Storage upload request",
        {
            "contentType": content_type,
            "fileSize": len(content),
            "maxSize": max_size,
            "bucket": bucket,
            "objectExtension": Path(object_path).suffix,
            "supabaseUrlLength": len(supabase_url),
        },
        "H3,H4",
    )
    # endregion

    headers = {
        "apikey": settings.SUPABASE_SERVICE_ROLE_KEY,
        "Authorization": f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}",
        "Content-Type": content_type or "application/octet-stream",
        "x-upsert": "true",
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(upload_url, content=content, headers=headers)
        response.raise_for_status()

    return f"{supabase_url}/storage/v1/object/public/{bucket}/{object_path}"
