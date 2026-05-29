from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.translation import TranslateRequest, TranslationResponse
from app.core.auth import get_optional_user
from app.core.llm import llm_service

router = APIRouter(prefix="/translate", tags=["translation"])


@router.post("/", response_model=TranslationResponse)
def translate(data: TranslateRequest, user: User = Depends(get_optional_user), db: Session = Depends(get_db)):
    result = llm_service.translate(data.text, data.source_lang, data.target_lang)
    return TranslationResponse(
        original_text=data.text,
        translated_text=result.get("translated_text", ""),
        source_lang=data.source_lang,
        target_lang=data.target_lang,
        cultural_notes=result.get("cultural_notes"),
        alternative_translations=result.get("alternatives", []),
    )
