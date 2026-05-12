from sqlalchemy import Column, DateTime, ForeignKey, Text, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.database import Base


class Reaction(Base):
    __tablename__ = "reactions"
    __table_args__ = (
        UniqueConstraint("user_id", "target_type", "target_id", name="reactions_user_target_unique"),
    )

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("uuid_generate_v4()"), index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True)
    target_type = Column(Text, nullable=True, index=True)
    target_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    reaction_type = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="reactions")
