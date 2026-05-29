from typing import Optional, List
from pydantic import BaseModel


class TranslateRequest(BaseModel):
    text: str
    source_lang: str = "auto"
    target_lang: str = "en"


class TranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    source_lang: str
    target_lang: str
    cultural_notes: Optional[str] = None
    alternative_translations: List[str] = []
