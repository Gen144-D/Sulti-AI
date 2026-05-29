from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine, SessionLocal
from app.models.user import User
from app.models.conversation import Conversation, Message
from app.models.lesson import Lesson, LessonProgress, QuizResult
from app.models.review import ReviewCard, Achievement
from app.models.user import SessionHistory as ReviewSessionHistory
from app.core.lesson_engine import lesson_engine

from app.routes import auth, conversation, lessons, progress, translation, speech, review, cultural


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version="1.0.0",
        description="SultiAI API — AI-powered Bisaya (Cebuano) language learning platform",
        docs_url="/docs" if settings.debug else None,
        redoc_url="/redoc" if settings.debug else None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        lesson_engine.seed_lessons(db)
    finally:
        db.close()

    app.include_router(auth.router, prefix="/api/v1")
    app.include_router(conversation.router, prefix="/api/v1")
    app.include_router(lessons.router, prefix="/api/v1")
    app.include_router(progress.router, prefix="/api/v1")
    app.include_router(translation.router, prefix="/api/v1")
    app.include_router(speech.router, prefix="/api/v1")
    app.include_router(review.router, prefix="/api/v1")
    app.include_router(cultural.router, prefix="/api/v1")

    @app.get("/api/v1/health")
    def health():
        return {"status": "ok", "app": settings.app_name}

    return app


app = create_app()
