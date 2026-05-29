from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.review import ReviewCard
from app.schemas.review import ReviewCardResponse, ReviewSessionRequest, ReviewSessionResponse
from app.core.auth import get_current_user
from app.core.review import review_service

router = APIRouter(prefix="/review", tags=["review"])


@router.get("/cards", response_model=list[ReviewCardResponse])
def get_due_cards(limit: int = 20, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cards = review_service.get_due_cards(user.id, db, limit)
    return cards


@router.post("/cards/respond", response_model=ReviewSessionResponse)
def respond_card(data: ReviewSessionRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    card = db.query(ReviewCard).filter(
        ReviewCard.id == data.card_id,
        ReviewCard.user_id == user.id,
    ).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    result = review_service.review_card(data.card_id, data.quality, db)
    return ReviewSessionResponse(
        card=result["card"],
        next_review_date=result["next_review_date"],
        new_interval=result["new_interval"],
    )
