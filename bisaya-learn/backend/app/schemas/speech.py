from typing import Optional
from pydantic import BaseModel


class PronunciationRequest(BaseModel):
    audio_base64: str
    expected_text: str
    language: str = "ceb"


class PronunciationScore(BaseModel):
    overall_score: float
    phoneme_scores: dict
    feedback: str
    correct_audio_base64: Optional[str] = None


class TTSRequest(BaseModel):
    text: str
    language: str = "ceb"
    voice: str = "default"


class TTSResponse(BaseModel):
    audio_base64: str
    duration_seconds: float
