import uuid
from datetime import datetime

from sqlalchemy import Column, String, Integer, Boolean, DateTime, Float, JSON, ForeignKey
from sqlalchemy.dialects.sqlite import TEXT
from sqlalchemy.orm import relationship

from app.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, nullable=True)
    username = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=True)
    native_language = Column(String, default="en")

    proficiency_level = Column(String, default="beginner")
    xp_points = Column(Integer, default=0)
    streak_days = Column(Integer, default=0)
    last_active_date = Column(DateTime, nullable=True)

    onboarding_completed = Column(Boolean, default=False)
    onboarding_score = Column(Float, nullable=True)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    conversations = relationship("Conversation", back_populates="user")
    lesson_progress = relationship("LessonProgress", back_populates="user")
    review_cards = relationship("ReviewCard", back_populates="user")
    achievements = relationship("Achievement", back_populates="user")
    quiz_results = relationship("QuizResult", back_populates="user")
    session_history = relationship("SessionHistory", back_populates="user")


class SessionHistory(Base):
    __tablename__ = "session_history"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    session_type = Column(String, nullable=False)
    mistakes = Column(JSON, default=list)
    topics_covered = Column(JSON, default=list)
    duration_minutes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="session_history")
