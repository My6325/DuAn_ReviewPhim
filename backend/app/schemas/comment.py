from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.user import UserSummary


class CommentBase(BaseModel):
    review_id: UUID
    content: str = Field(..., min_length=1)
    parent_id: UUID | None = None


class CommentCreate(CommentBase):
    pass


class CommentRead(CommentBase):
    id: UUID
    user_id: UUID | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None
    user: UserSummary | None = None
    replies: list[CommentRead] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
