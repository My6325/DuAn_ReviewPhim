from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.movie import MovieRead


class FavoriteCreate(BaseModel):
    movie_id: UUID


class FavoriteRead(BaseModel):
    id: UUID
    user_id: UUID | None = None
    movie_id: UUID | None = None
    created_at: datetime | None = None
    movie: MovieRead | None = None

    model_config = ConfigDict(from_attributes=True)
