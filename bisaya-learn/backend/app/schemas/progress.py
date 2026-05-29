from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel


class ProgressSummary(BaseModel):
    total_xp: int
    current_streak: int
    lessons_completed: int
    lessons_in_progress: int
    average_score: float
    total_conversations: int
    total_practice_time_minutes: int


class AchievementResponse(BaseModel):
    id: str
    achievement_type: str
    title: str
    description: Optional[str] = None
    icon: Optional[str] = None
    xp_reward: int
    unlocked_at: datetime

    class Config:
        from_attributes = True


class FluencyMap(BaseModel):
    categories: Dict[str, Dict[str, Any]]


class StreakResponse(BaseModel):
    current_streak: int
    longest_streak: int
    today_active: bool
    this_week: List[bool]
