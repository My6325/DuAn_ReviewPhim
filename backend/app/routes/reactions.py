from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Comment, Reaction, Review, User
from app.schemas.reaction import ReactionCreate, ReactionRead, ReactionTarget


router = APIRouter(prefix="/reactions", tags=["Reactions"])


def _target_exists(db: Session, target_type: ReactionTarget, target_id: UUID) -> bool:
    if target_type == "review":
        return db.get(Review, target_id) is not None
    return db.get(Comment, target_id) is not None


@router.get("/{target_type}/{target_id}", response_model=list[ReactionRead])
def list_reactions(target_type: ReactionTarget, target_id: UUID, db: Session = Depends(get_db)) -> list[Reaction]:
    return (
        db.query(Reaction)
        .filter(Reaction.target_type == target_type, Reaction.target_id == target_id)
        .order_by(Reaction.created_at.desc())
        .all()
    )


@router.post("", response_model=ReactionRead, status_code=status.HTTP_201_CREATED)
def upsert_reaction(
    payload: ReactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Reaction:
    if not _target_exists(db, payload.target_type, payload.target_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reaction target not found")

    reaction = (
        db.query(Reaction)
        .filter(
            Reaction.user_id == current_user.id,
            Reaction.target_type == payload.target_type,
            Reaction.target_id == payload.target_id,
        )
        .first()
    )

    if reaction is None:
        reaction = Reaction(
            user_id=current_user.id,
            target_type=payload.target_type,
            target_id=payload.target_id,
            reaction_type=payload.reaction_type,
        )
        db.add(reaction)
    else:
        reaction.reaction_type = payload.reaction_type

    db.commit()
    db.refresh(reaction)
    return reaction


@router.delete("/{reaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reaction(
    reaction_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    reaction = db.get(Reaction, reaction_id)
    if reaction is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reaction not found")
    if reaction.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to delete this reaction")

    db.delete(reaction)
    db.commit()
