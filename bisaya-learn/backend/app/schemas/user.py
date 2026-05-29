from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel


class UserCreate(BaseModel):
    email: Optional[str] = None
    username: str
    password: Optional[str] = None
    native_language: str = "en"


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: str
    email: Optional[str] = None
    username: str
    native_language: str
    proficiency_level: str
    xp_points: int
    streak_days: int
    onboarding_completed: bool
    onboarding_score: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class OnboardingRequest(BaseModel):
    answers: List[dict]


class OnboardingResponse(BaseModel):
    score: float
    proficiency_level: str
    recommendations: List[str]
