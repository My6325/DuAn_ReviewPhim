from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict


ReactionTarget = Literal["review", "comment"]
ReactionType = Literal["like", "love", "haha", "sad", "angry"]


class ReactionCreate(BaseModel):
    target_type: ReactionTarget
    target_id: UUID
    reaction_type: ReactionType


class ReactionRead(ReactionCreate):
    id: UUID
    user_id: UUID | None = None
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
