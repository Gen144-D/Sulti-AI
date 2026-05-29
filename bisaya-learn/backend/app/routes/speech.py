from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.speech import PronunciationRequest, PronunciationScore, TTSRequest, TTSResponse
from app.core.auth import get_current_user, get_optional_user
from app.core.speech import speech_service

router = APIRouter(prefix="/speech", tags=["speech"])


@router.post("/pronounce", response_model=PronunciationScore)
def score_pronunciation(data: PronunciationRequest, user: User = Depends(get_optional_user), db: Session = Depends(get_db)):
    result = speech_service.score_pronunciation(data.audio_base64, data.expected_text, data.language)
    return PronunciationScore(
        overall_score=result["overall_score"],
        phoneme_scores=result["phoneme_scores"],
        feedback=result["feedback"],
        correct_audio_base64=result.get("correct_audio_base64"),
    )


@router.post("/synthesize", response_model=TTSResponse)
def synthesize(data: TTSRequest, user: User = Depends(get_optional_user), db: Session = Depends(get_db)):
    audio, duration = speech_service.synthesize_speech(data.text, data.language, data.voice)
    return TTSResponse(audio_base64=audio, duration_seconds=duration)
