import json
import os
import time
from pathlib import Path
from uuid import UUID

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import File, UploadFile
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.config import settings
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Favorite, Movie, User
from app.schemas.favorite import FavoriteRead
from app.schemas.user import UserRead, UserUpdate
from app.services.auth_service import get_password_hash
from app.services.storage_service import AvatarUploadError, upload_avatar_to_supabase


router = APIRouter(prefix="/users", tags=["Users"])


# region agent log
def _agent_debug_log(message: str, data: dict, hypothesis_id: str) -> None:
    payload = {
        "sessionId": "0c7339",
        "runId": "avatar-upload-initial",
        "hypothesisId": hypothesis_id,
        "location": "backend/app/routes/users.py",
        "message": message,
        "data": data,
        "timestamp": int(time.time() * 1000),
    }
    log_path = Path(__file__).resolve().parents[3] / "debug-0c7339.log"
    with log_path.open("a", encoding="utf-8") as log_file:
        log_file.write(json.dumps(payload, ensure_ascii=False) + "\n")
# endregion


@router.get("/me", response_model=UserRead)
def get_me(current_user: User = Depends(get_current_user)) -> User:
    return current_user


@router.put("/me", response_model=UserRead)
def update_me(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    if payload.username is not None:
        username = payload.username.strip()
        existing_user = db.query(User).filter(User.username == username, User.id != current_user.id).first()
        if existing_user:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already exists")
        current_user.username = username

    if payload.avatar_url is not None:
        current_user.avatar_url = payload.avatar_url
    if payload.bio is not None:
        current_user.bio = payload.bio
    if payload.password is not None:
        try:
            current_user.password_hash = get_password_hash(payload.password)
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not update user") from exc

    db.refresh(current_user)
    return current_user


@router.post("/me/avatar", response_model=UserRead)
async def upload_my_avatar(
    avatar: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    content = await avatar.read()
    # region agent log
    _agent_debug_log(
        "avatar upload route received request",
        {
            "pid": os.getpid(),
            "cwd": os.getcwd(),
            "contentType": avatar.content_type,
            "fileSize": len(content),
            "hasSupabaseUrl": bool(settings.SUPABASE_URL),
            "supabaseUrlLength": len(settings.SUPABASE_URL),
            "hasServiceRoleKey": bool(settings.SUPABASE_SERVICE_ROLE_KEY),
            "serviceRoleKeyLength": len(settings.SUPABASE_SERVICE_ROLE_KEY),
            "bucket": settings.SUPABASE_AVATAR_BUCKET,
        },
        "H1,H2,H3",
    )
    # endregion

    try:
        avatar_url = await upload_avatar_to_supabase(
            user_id=current_user.id,
            content=content,
            filename=avatar.filename,
            content_type=avatar.content_type,
        )
    except AvatarUploadError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Supabase Storage upload failed: {exc.response.text}",
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Supabase Storage request failed: {exc}",
        ) from exc

    current_user.avatar_url = avatar_url
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/me/favorites", response_model=list[FavoriteRead])
def get_my_favorites(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Favorite]:
    return (
        db.query(Favorite)
        .options(selectinload(Favorite.movie).selectinload(Movie.genres))
        .filter(Favorite.user_id == current_user.id)
        .order_by(Favorite.created_at.desc())
        .all()
    )


@router.get("/{user_id}", response_model=UserRead)
def get_user(user_id: UUID, db: Session = Depends(get_db)) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user
