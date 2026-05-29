from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class ReviewCardResponse(BaseModel):
    id: str
    front_text: str
    back_text: str
    context: Optional[str] = None
    source_type: str
    interval_days: int
    next_review_date: datetime
    repetitions: int

    class Config:
        from_attributes = True


class ReviewSessionRequest(BaseModel):
    card_id: str
    quality: int


class ReviewSessionResponse(BaseModel):
    card: ReviewCardResponse
    next_review_date: datetime
    new_interval: int
