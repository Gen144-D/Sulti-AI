from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.cultural import CulturalNoteResponse, CulturalNoteRequest
from app.core.auth import get_optional_user
from app.core.llm import llm_service

router = APIRouter(prefix="/cultural", tags=["cultural"])


@router.post("/notes", response_model=CulturalNoteResponse)
def get_cultural_note(data: CulturalNoteRequest, user: User = Depends(get_optional_user), db: Session = Depends(get_db)):
    result = llm_service.generate_cultural_note(data.word_or_phrase)
    return CulturalNoteResponse(
        id="",
        word_or_phrase=result.get("word_or_phrase", data.word_or_phrase),
        note=result.get("note", ""),
        context=result.get("context", ""),
        related_terms=result.get("related_terms", []),
        category=result.get("category", "general"),
    )
