from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.review import ReviewCard
from app.models.user import User


class ReviewService:
    def __init__(self):
        pass

    def create_review_card(self, user_id: str, front: str, back: str, context: Optional[str],
                          source_type: str, source_id: Optional[str], db: Session) -> ReviewCard:
        card = ReviewCard(
            user_id=user_id,
            source_type=source_type,
            source_id=source_id,
            front_text=front,
            back_text=back,
            context=context,
        )
        db.add(card)
        db.commit()
        db.refresh(card)
        return card

    def get_due_cards(self, user_id: str, db: Session, limit: int = 20) -> List[ReviewCard]:
        now = datetime.utcnow()
        return db.query(ReviewCard).filter(
            ReviewCard.user_id == user_id,
            ReviewCard.next_review_date <= now,
        ).order_by(ReviewCard.next_review_date).limit(limit).all()

    def review_card(self, card_id: str, quality: int, db: Session) -> dict:
        card = db.query(ReviewCard).filter(ReviewCard.id == card_id).first()
        if not card:
            raise ValueError("Card not found")

        if quality < 3:
            card.interval_days = 1
            card.repetitions = 0
        else:
            if card.repetitions == 0:
                card.interval_days = 1
            elif card.repetitions == 1:
                card.interval_days = 6
            else:
                card.interval_days = int(card.interval_days * card.ease_factor)

            card.repetitions += 1

        card.ease_factor = max(1.3, card.ease_factor + 0.1 - 0.2 * (4 - quality) / 4)
        card.next_review_date = datetime.utcnow() + timedelta(days=card.interval_days)
        card.last_reviewed = datetime.utcnow()

        db.commit()
        db.refresh(card)

        return {
            "card": card,
            "next_review_date": card.next_review_date,
            "new_interval": card.interval_days,
        }

    def generate_cards_from_mistake(self, user_id: str, mistake: dict, db: Session):
        return self.create_review_card(
            user_id=user_id,
            front=mistake.get("question", "Review"),
            back=mistake.get("correct_answer", ""),
            context=mistake.get("explanation", ""),
            source_type="quiz_mistake",
            source_id=mistake.get("lesson_id"),
            db=db,
        )


review_service = ReviewService()
