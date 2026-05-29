from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserResponse, TokenResponse, OnboardingRequest, OnboardingResponse
from app.core.auth import hash_password, verify_password, create_access_token, get_current_user
from app.core.llm import llm_service
from app.core.lesson_engine import lesson_engine

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(
        (User.username == data.username) | (User.email == data.email)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")

    user = User(
        username=data.username,
        email=data.email,
        hashed_password=hash_password(data.password) if data.password else None,
        native_language=data.native_language,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.id})
    return TokenResponse(access_token=token, user=user)


@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == data.username).first()
    if not user or not user.hashed_password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": user.id})
    return TokenResponse(access_token=token, user=user)


@router.get("/me", response_model=UserResponse)
def get_me(user: User = Depends(get_current_user)):
    return user


@router.post("/onboarding", response_model=OnboardingResponse)
def complete_onboarding(data: OnboardingRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    result = llm_service.grade_onboarding(data.answers)
    user.onboarding_completed = True
    user.onboarding_score = result.get("score", 0)
    user.proficiency_level = result.get("proficiency_level", "beginner")
    db.commit()

    return OnboardingResponse(
        score=result.get("score", 0),
        proficiency_level=result.get("proficiency_level", "beginner"),
        recommendations=result.get("recommendations", []),
    )
