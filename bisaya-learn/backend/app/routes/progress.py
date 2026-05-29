from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.review import Achievement
from app.schemas.progress import ProgressSummary, AchievementResponse, FluencyMap, StreakResponse
from app.core.auth import get_current_user
from app.core.progress import progress_service

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/summary", response_model=ProgressSummary)
def get_summary(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return progress_service.get_progress_summary(user, db)


@router.get("/streak", response_model=StreakResponse)
def get_streak(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    today = __import__("datetime").datetime.utcnow()
    this_week = []
    for i in range(7):
        day = today - __import__("datetime").timedelta(days=i)
        this_week.append(user.last_active_date and user.last_active_date.date() == day.date())

    return StreakResponse(
        current_streak=user.streak_days or 0,
        longest_streak=user.streak_days or 0,
        today_active=user.last_active_date and user.last_active_date.date() == today.date(),
        this_week=list(reversed(this_week)),
    )


@router.get("/achievements", response_model=list[AchievementResponse])
def get_achievements(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    achievements = db.query(Achievement).filter(
        Achievement.user_id == user.id
    ).order_by(Achievement.unlocked_at.desc()).all()
    return achievements


@router.get("/fluency-map", response_model=FluencyMap)
def get_fluency_map(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return progress_service.get_fluency_map(user, db)
