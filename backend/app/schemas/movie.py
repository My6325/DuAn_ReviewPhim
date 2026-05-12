from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class GenreRead(BaseModel):
    id: int
    name: str
    tmdb_id: int

    model_config = ConfigDict(from_attributes=True)


class MovieBase(BaseModel):
    tmdb_id: int
    title: str
    overview: str | None = None
    poster_path: str | None = None
    backdrop_path: str | None = None
    release_date: date | None = None
    vote_average: float | None = None
    runtime: int | None = None


class MovieCreate(MovieBase):
    genre_ids: list[int] = Field(default_factory=list)


class MovieRead(MovieBase):
    id: UUID
    cached_at: datetime | None = None
    genres: list[GenreRead] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
