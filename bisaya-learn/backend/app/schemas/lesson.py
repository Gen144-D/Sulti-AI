from datetime import datetime
from typing import Optional, List, Any, Dict
from pydantic import BaseModel


class LessonResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    difficulty: str
    category: str
    order_index: int
    content: Dict[str, Any]
    prerequisites: List[str] = []
    cultural_notes: List[Dict] = []
    vocabulary: List[Dict] = []

    class Config:
        from_attributes = True


class LessonProgressResponse(BaseModel):
    id: str
    lesson_id: str
    lesson_title: str
    status: str
    score: Optional[float] = None
    attempts: int
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class QuizSubmitRequest(BaseModel):
    lesson_id: str
    answers: List[Dict[str, Any]]


class QuizResultResponse(BaseModel):
    id: str
    lesson_id: str
    score: float
    max_score: float
    mistakes: List[Dict] = []
    created_at: datetime

    class Config:
        from_attributes = True


class LessonRecommendation(BaseModel):
    next_lesson: Optional[LessonResponse] = None
    review_lessons: List[LessonResponse] = []
