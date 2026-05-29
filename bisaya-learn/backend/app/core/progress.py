from datetime import datetime, timedelta
from typing import List
from sqlalchemy.orm import Session

from app.models.user import User, SessionHistory
from app.models.lesson import LessonProgress, QuizResult
from app.models.review import Achievement
from app.models.conversation import Conversation

ACHIEVEMENT_DEFINITIONS = {
    "first_lesson": {"title": "First Steps", "description": "Complete your first lesson", "icon": "🎯", "xp": 50},
    "five_lessons": {"title": "Dedicated Learner", "description": "Complete 5 lessons", "icon": "📚", "xp": 100},
    "ten_lessons": {"title": "Bisaya Scholar", "description": "Complete 10 lessons", "icon": "🎓", "xp": 250},
    "perfect_quiz": {"title": "Perfect Score", "description": "Get 100% on any quiz", "icon": "💯", "xp": 150},
    "streak_3": {"title": "Consistent", "description": "3-day streak", "icon": "🔥", "xp": 75},
    "streak_7": {"title": "Week Warrior", "description": "7-day streak", "icon": "🔥", "xp": 200},
    "streak_30": {"title": "Unstoppable", "description": "30-day streak", "icon": "💪", "xp": 500},
    "first_conversation": {"title": "Chatty", "description": "Have your first conversation", "icon": "💬", "xp": 50},
    "ten_conversations": {"title": "Social Butterfly", "description": "Have 10 conversations", "icon": "🦋", "xp": 300},
    "xp_1000": {"title": "XP Hunter", "description": "Earn 1000 XP", "icon": "⭐", "xp": 200},
    "xp_5000": {"title": "XP Master", "description": "Earn 5000 XP", "icon": "🌟", "xp": 500},
    "vocabulary_master": {"title": "Vocabulary Master", "description": "Learn 50 vocabulary words", "icon": "📖", "xp": 300},
}


class ProgressService:
    def __init__(self):
        pass

    def add_xp(self, user: User, amount: int, db: Session):
        user.xp_points = (user.xp_points or 0) + amount
        db.commit()
        self.check_xp_achievements(user, db)

    def update_streak(self, user: User, db: Session):
        today = datetime.utcnow().date()
        last_active = user.last_active_date

        if last_active is None:
            user.streak_days = 1
        elif last_active.date() == today:
            return
        elif last_active.date() == today - timedelta(days=1):
            user.streak_days = (user.streak_days or 0) + 1
        else:
            user.streak_days = 1

        user.last_active_date = datetime.utcnow()
        db.commit()

        self.check_streak_achievements(user, db)

    def check_streak_achievements(self, user: User, db: Session):
        streak = user.streak_days or 0
        existing = {a.achievement_type for a in db.query(Achievement).filter(Achievement.user_id == user.id).all()}

        streak_checks = [(3, "streak_3"), (7, "streak_7"), (30, "streak_30")]
        for days, key in streak_checks:
            if streak >= days and key not in existing:
                self.unlock_achievement(user, key, db)

    def check_xp_achievements(self, user: User, db: Session):
        xp = user.xp_points or 0
        existing = {a.achievement_type for a in db.query(Achievement).filter(Achievement.user_id == user.id).all()}

        xp_checks = [(1000, "xp_1000"), (5000, "xp_5000")]
        for threshold, key in xp_checks:
            if xp >= threshold and key not in existing:
                self.unlock_achievement(user, key, db)

    def check_lesson_achievements(self, user: User, db: Session):
        existing = {a.achievement_type for a in db.query(Achievement).filter(Achievement.user_id == user.id).all()}
        completed_count = db.query(LessonProgress).filter(
            LessonProgress.user_id == user.id,
            LessonProgress.status == "completed"
        ).count()

        lesson_checks = [
            (1, "first_lesson"),
            (5, "five_lessons"),
            (10, "ten_lessons"),
        ]
        for count, key in lesson_checks:
            if completed_count >= count and key not in existing:
                self.unlock_achievement(user, key, db)

    def check_quiz_achievements(self, user: User, db: Session):
        existing = {a.achievement_type for a in db.query(Achievement).filter(Achievement.user_id == user.id).all()}
        perfect = db.query(QuizResult).filter(
            QuizResult.user_id == user.id,
            QuizResult.score == QuizResult.max_score,
            QuizResult.max_score > 0,
        ).first()
        if perfect and "perfect_quiz" not in existing:
            self.unlock_achievement(user, "perfect_quiz", db)

    def check_conversation_achievements(self, user: User, db: Session):
        existing = {a.achievement_type for a in db.query(Achievement).filter(Achievement.user_id == user.id).all()}
        conv_count = db.query(Conversation).filter(Conversation.user_id == user.id).count()

        conv_checks = [(1, "first_conversation"), (10, "ten_conversations")]
        for count, key in conv_checks:
            if conv_count >= count and key not in existing:
                self.unlock_achievement(user, key, db)

    def unlock_achievement(self, user: User, achievement_key: str, db: Session):
        if achievement_key not in ACHIEVEMENT_DEFINITIONS:
            return

        definition = ACHIEVEMENT_DEFINITIONS[achievement_key]
        achievement = Achievement(
            user_id=user.id,
            achievement_type=achievement_key,
            title=definition["title"],
            description=definition["description"],
            icon=definition["icon"],
            xp_reward=definition["xp"],
        )
        db.add(achievement)
        user.xp_points = (user.xp_points or 0) + definition["xp"]
        db.commit()

    def get_progress_summary(self, user: User, db: Session) -> dict:
        completed = db.query(LessonProgress).filter(
            LessonProgress.user_id == user.id,
            LessonProgress.status == "completed"
        ).count()

        in_progress = db.query(LessonProgress).filter(
            LessonProgress.user_id == user.id,
            LessonProgress.status == "in_progress"
        ).count()

        avg_score = db.query(QuizResult).filter(QuizResult.user_id == user.id)
        avg = sum(r.score / r.max_score for r in avg_score if r.max_score > 0) / max(avg_score.count(), 1)

        conv_count = db.query(Conversation).filter(Conversation.user_id == user.id).count()
        total_time = db.query(SessionHistory).filter(SessionHistory.user_id == user.id)

        return {
            "total_xp": user.xp_points or 0,
            "current_streak": user.streak_days or 0,
            "lessons_completed": completed,
            "lessons_in_progress": in_progress,
            "average_score": round(avg * 100, 1),
            "total_conversations": conv_count,
            "total_practice_time_minutes": sum(s.duration_minutes or 0 for s in total_time),
        }

    def get_fluency_map(self, user: User, db: Session) -> dict:
        progress = db.query(LessonProgress).join(
            LessonProgress, LessonProgress.lesson_id == Lesson.id
        )
        from app.models.lesson import Lesson
        progress = db.query(LessonProgress, Lesson).join(
            Lesson, LessonProgress.lesson_id == Lesson.id
        ).filter(LessonProgress.user_id == user.id).all()

        categories = {}
        for lp, lesson in progress:
            cat = lesson.category
            if cat not in categories:
                categories[cat] = {"mastered": 0, "in_progress": 0, "not_started": 0, "total": 0}
            categories[cat]["total"] += 1
            if lp.status == "completed" and (lp.score or 0) >= 0.8:
                categories[cat]["mastered"] += 1
            elif lp.status == "in_progress" or (lp.status == "completed" and (lp.score or 0) < 0.8):
                categories[cat]["in_progress"] += 1
            else:
                categories[cat]["not_started"] += 1

        return {"categories": categories}

    def record_session(self, user: User, session_type: str, mistakes: list, topics: list, duration: int, db: Session):
        session = SessionHistory(
            user_id=user.id,
            session_type=session_type,
            mistakes=mistakes,
            topics_covered=topics,
            duration_minutes=duration,
        )
        db.add(session)
        db.commit()


progress_service = ProgressService()
