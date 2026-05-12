from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserSummary


class ReviewBase(BaseModel):
    movie_id: UUID
    rating: float | None = Field(default=None, ge=0, le=10)
    content: str = Field(..., min_length=1)


class ReviewCreate(ReviewBase):
    pass


class ReviewUpdate(BaseModel):
    rating: float | None = Field(default=None, ge=0, le=10)
    content: str | None = None


class ReviewRead(ReviewBase):
    id: UUID
    user_id: UUID | None = None
    likes_count: int | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
    user: UserSummary | None = None

    model_config = ConfigDict(from_attributes=True)
