from datetime import date, datetime, timezone
from typing import Any
from uuid import UUID

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Genre, Movie
from app.schemas.movie import GenreRead, MovieRead
from app.services.tmdb_service import TMDBService


router = APIRouter(prefix="/movies", tags=["Movies"])
tmdb_service = TMDBService()


def _parse_date(value: str | None) -> date | None:
    if not value:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def _tmdb_unavailable_error(exc: httpx.HTTPError) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"TMDB API request failed: {exc}",
    )


def _sync_genres_from_tmdb(db: Session, genres_payload: list[dict[str, Any]]) -> list[Genre]:
    genres: list[Genre] = []
    for item in genres_payload:
        tmdb_id = item.get("id")
        name = item.get("name")
        if tmdb_id is None or not name:
            continue

        genre = db.query(Genre).filter(Genre.tmdb_id == tmdb_id).first()
        if genre is None:
            genre = Genre(tmdb_id=tmdb_id, name=name)
            db.add(genre)
        else:
            genre.name = name
        genres.append(genre)

    return genres


def _existing_genres(db: Session, genre_ids: list[int]) -> list[Genre]:
    if not genre_ids:
        return []
    return db.query(Genre).filter(Genre.tmdb_id.in_(genre_ids)).all()


def upsert_movie_from_tmdb(db: Session, payload: dict[str, Any]) -> Movie:
    tmdb_id = payload.get("id")
    title = payload.get("title") or payload.get("name")
    if tmdb_id is None or not title:
        raise ValueError("TMDB payload must include id and title")

    movie = db.query(Movie).filter(Movie.tmdb_id == tmdb_id).first()
    if movie is None:
        movie = Movie(tmdb_id=tmdb_id, title=title)
        db.add(movie)

    movie.title = title
    movie.overview = payload.get("overview")
    movie.poster_path = payload.get("poster_path")
    movie.backdrop_path = payload.get("backdrop_path")
    movie.release_date = _parse_date(payload.get("release_date"))
    movie.vote_average = payload.get("vote_average")
    movie.runtime = payload.get("runtime")
    movie.cached_at = datetime.now(timezone.utc)

    if "genres" in payload:
        movie.genres = _sync_genres_from_tmdb(db, payload.get("genres") or [])
    elif "genre_ids" in payload:
        movie.genres = _existing_genres(db, payload.get("genre_ids") or [])

    return movie


@router.get("", response_model=list[MovieRead])
async def list_movies(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    sync_tmdb: bool = Query(default=True),
    db: Session = Depends(get_db),
) -> list[Movie]:
    query = db.query(Movie).options(selectinload(Movie.genres))
    movies = (
        query.order_by(Movie.cached_at.desc().nullslast(), Movie.vote_average.desc().nullslast())
        .offset(skip)
        .limit(limit)
        .all()
    )

    if movies or not sync_tmdb or skip > 0:
        return movies

    try:
        payload = await tmdb_service.get_popular_movies()
    except httpx.HTTPError as exc:
        raise _tmdb_unavailable_error(exc) from exc

    movies = [upsert_movie_from_tmdb(db, item) for item in payload.get("results", [])[:limit]]
    db.commit()
    for movie in movies:
        db.refresh(movie)
    return movies


@router.get("/search", response_model=list[MovieRead])
async def search_movies(
    q: str = Query(..., min_length=1),
    limit: int = Query(default=20, ge=1, le=100),
    sync_tmdb: bool = Query(default=True),
    db: Session = Depends(get_db),
) -> list[Movie]:
    movies = (
        db.query(Movie)
        .options(selectinload(Movie.genres))
        .filter(Movie.title.ilike(f"%{q}%"))
        .order_by(Movie.vote_average.desc().nullslast(), Movie.cached_at.desc().nullslast())
        .limit(limit)
        .all()
    )
    if movies or not sync_tmdb:
        return movies

    try:
        payload = await tmdb_service.search_movies(q)
    except httpx.HTTPError as exc:
        raise _tmdb_unavailable_error(exc) from exc

    movies = [upsert_movie_from_tmdb(db, item) for item in payload.get("results", [])[:limit]]
    db.commit()
    for movie in movies:
        db.refresh(movie)
    return movies


@router.get("/genre/{genre_id}", response_model=list[MovieRead])
async def movies_by_genre(
    genre_id: int,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    sync_tmdb: bool = Query(default=True),
    db: Session = Depends(get_db),
) -> list[Movie]:
    movies = (
        db.query(Movie)
        .options(selectinload(Movie.genres))
        .join(Movie.genres)
        .filter(Genre.tmdb_id == genre_id)
        .order_by(Movie.vote_average.desc().nullslast(), Movie.cached_at.desc().nullslast())
        .offset(skip)
        .limit(limit)
        .all()
    )
    if movies or not sync_tmdb or skip > 0:
        return movies

    try:
        payload = await tmdb_service.discover_by_genre(genre_id)
    except httpx.HTTPError as exc:
        raise _tmdb_unavailable_error(exc) from exc

    movies = [upsert_movie_from_tmdb(db, item) for item in payload.get("results", [])[:limit]]
    db.commit()
    for movie in movies:
        db.refresh(movie)
    return movies


@router.get("/genres", response_model=list[GenreRead])
async def list_genres(sync_tmdb: bool = Query(default=True), db: Session = Depends(get_db)) -> list[Genre]:
    genres = db.query(Genre).order_by(Genre.name).all()
    if genres or not sync_tmdb:
        return genres

    try:
        payload = await tmdb_service.get_genres()
    except httpx.HTTPError as exc:
        raise _tmdb_unavailable_error(exc) from exc

    genres = _sync_genres_from_tmdb(db, payload.get("genres", []))
    db.commit()
    return db.query(Genre).order_by(Genre.name).all()


@router.post("/tmdb/{tmdb_id}", response_model=MovieRead, status_code=status.HTTP_201_CREATED)
async def cache_movie_from_tmdb(tmdb_id: int, db: Session = Depends(get_db)) -> Movie:
    try:
        payload = await tmdb_service.get_movie_details(tmdb_id)
    except httpx.HTTPError as exc:
        raise _tmdb_unavailable_error(exc) from exc

    movie = upsert_movie_from_tmdb(db, payload)
    db.commit()
    db.refresh(movie)
    return movie


@router.get("/{movie_id}", response_model=MovieRead)
async def get_movie(movie_id: UUID, db: Session = Depends(get_db)) -> Movie:
    movie = (
        db.query(Movie)
        .options(selectinload(Movie.genres))
        .filter(Movie.id == movie_id)
        .first()
    )
    if movie is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")

    return movie
