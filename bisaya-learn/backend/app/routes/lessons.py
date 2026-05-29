from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.lesson import Lesson, LessonProgress, QuizResult
from app.schemas.lesson import (
    LessonResponse, LessonProgressResponse, QuizSubmitRequest,
    QuizResultResponse, LessonRecommendation,
)
from app.core.auth import get_current_user
from app.core.lesson_engine import lesson_engine
from app.core.progress import progress_service
from app.core.review import review_service

router = APIRouter(prefix="/lessons", tags=["lessons"])


@router.get("/", response_model=list[LessonResponse])
def list_lessons(category: str = None, difficulty: str = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Lesson).filter(Lesson.is_active == True)
    if category:
        query = query.filter(Lesson.category == category)
    if difficulty:
        query = query.filter(Lesson.difficulty == difficulty)
    return query.order_by(Lesson.order_index).all()


@router.get("/recommended", response_model=LessonRecommendation)
def get_recommended(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return lesson_engine.get_recommended_lesson(user, db)


@router.get("/{lesson_id}", response_model=LessonResponse)
def get_lesson(lesson_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")
    return lesson


@router.get("/{lesson_id}/progress", response_model=LessonProgressResponse)
def get_lesson_progress(lesson_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    progress = db.query(LessonProgress).filter(
        LessonProgress.user_id == user.id,
        LessonProgress.lesson_id == lesson_id,
    ).first()
    if not progress:
        lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found")
        return LessonProgressResponse(
            id="",
            lesson_id=lesson_id,
            lesson_title=lesson.title,
            status="not_started",
            attempts=0,
        )

    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    return LessonProgressResponse(
        id=progress.id,
        lesson_id=progress.lesson_id,
        lesson_title=lesson.title if lesson else "",
        status=progress.status,
        score=progress.score,
        attempts=progress.attempts,
        completed_at=progress.completed_at,
    )


@router.post("/{lesson_id}/start")
def start_lesson(lesson_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    progress = db.query(LessonProgress).filter(
        LessonProgress.user_id == user.id,
        LessonProgress.lesson_id == lesson_id,
    ).first()

    if not progress:
        progress = LessonProgress(
            user_id=user.id,
            lesson_id=lesson_id,
            status="in_progress",
        )
        db.add(progress)
    else:
        progress.status = "in_progress"

    db.commit()
    return {"status": "started", "lesson_id": lesson_id}


@router.post("/{lesson_id}/quiz", response_model=list)
def generate_quiz(lesson_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    return lesson_engine.generate_lesson_quiz(lesson)


@router.post("/{lesson_id}/submit", response_model=QuizResultResponse)
def submit_quiz(lesson_id: str, data: QuizSubmitRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    result = lesson_engine.evaluate_quiz(lesson.content, data.answers)

    quiz_result = QuizResult(
        user_id=user.id,
        lesson_id=lesson_id,
        score=result["score"],
        max_score=result["max_score"],
        answers=data.answers,
        mistakes=result["mistakes"],
    )
    db.add(quiz_result)

    progress = db.query(LessonProgress).filter(
        LessonProgress.user_id == user.id,
        LessonProgress.lesson_id == lesson_id,
    ).first()

    if not progress:
        progress = LessonProgress(
            user_id=user.id,
            lesson_id=lesson_id,
            status="completed",
            score=result["score"],
            attempts=1,
        )
        db.add(progress)
    else:
        progress.attempts = (progress.attempts or 0) + 1
        if result["score"] > (progress.score or 0):
            progress.score = result["score"]
        if result["score"] >= 0.7:
            progress.status = "completed"
            progress.completed_at = __import__("datetime").datetime.utcnow()

    db.commit()

    xp_earned = int(result["score"] * 100)
    progress_service.add_xp(user, xp_earned, db)
    progress_service.check_lesson_achievements(user, db)
    progress_service.check_quiz_achievements(user, db)
    progress_service.update_streak(user, db)

    for mistake in result["mistakes"]:
        review_service.create_review_card(
            user_id=user.id,
            front=mistake.get("question", "Review"),
            back=mistake.get("correct_answer", ""),
            context=mistake.get("explanation", ""),
            source_type="quiz_mistake",
            source_id=lesson_id,
            db=db,
        )

    return QuizResultResponse(
        id=quiz_result.id,
        lesson_id=lesson_id,
        score=result["score"],
        max_score=result["max_score"],
        mistakes=result["mistakes"],
        created_at=quiz_result.created_at,
    )
