from typing import Optional, List
from pydantic import BaseModel


class CulturalNoteResponse(BaseModel):
    id: str
    word_or_phrase: str
    note: str
    context: str
    related_terms: List[str] = []
    category: str

    class Config:
        from_attributes = True


class CulturalNoteRequest(BaseModel):
    word_or_phrase: str
