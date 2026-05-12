from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Favorite, Movie, User
from app.schemas.favorite import FavoriteCreate, FavoriteRead


router = APIRouter(prefix="/favorites", tags=["Favorites"])


@router.get("", response_model=list[FavoriteRead])
def list_favorites(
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


@router.post("", response_model=FavoriteRead, status_code=status.HTTP_201_CREATED)
def add_favorite(
    payload: FavoriteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Favorite:
    movie = db.get(Movie, payload.movie_id)
    if movie is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")

    favorite = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.movie_id == payload.movie_id)
        .first()
    )
    if favorite is not None:
        return favorite

    favorite = Favorite(user_id=current_user.id, movie_id=payload.movie_id)
    db.add(favorite)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        favorite = (
            db.query(Favorite)
            .filter(Favorite.user_id == current_user.id, Favorite.movie_id == payload.movie_id)
            .first()
        )
        if favorite is None:
            raise

    db.refresh(favorite)
    return favorite


@router.delete("/{favorite_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    favorite_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    favorite = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.id == favorite_id)
        .first()
    )
    if favorite is None:
        favorite = (
            db.query(Favorite)
            .filter(Favorite.user_id == current_user.id, Favorite.movie_id == favorite_id)
            .first()
        )
    if favorite is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Favorite not found")

    db.delete(favorite)
    db.commit()
