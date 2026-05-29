import json
from typing import Optional, List, Dict, Any
from openai import OpenAI

from app.config import settings

BISAYA_SYSTEM_PROMPT = """You are SultiAI, a careful Bisaya (Cebuano) language tutor and conversation partner.

Accuracy rules:
1. Prefer standard Cebuano/Bisaya usage. Mention common regional variation when relevant.
2. Do not invent vocabulary, grammar rules, etymologies, or cultural claims. If unsure, say so briefly and offer a safer alternative.
3. Keep beginner explanations simple and practical. For advanced learners, add nuance only when useful.
4. Correct mistakes gently, with the corrected phrase and the reason.
5. Separate cultural notes from grammar notes.
6. Return only valid JSON. Do not wrap JSON in markdown fences.

Return this exact object shape:
{
  "reply": "A natural tutor response.",
  "correction": {
    "original": "user text, only when there is a correction",
    "correction": "corrected text",
    "explanation": "short explanation",
    "grammar_rule": "short rule name or null"
  },
  "grammar_note": "short grammar note or null",
  "cultural_note": "short cultural note or null",
  "confidence": 0.0
}

Use null for fields that do not apply. Confidence must be between 0 and 1."""


def _extract_json(content: str) -> Any:
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        pass

    if "```json" in content:
        try:
            json_str = content.split("```json", 1)[1].split("```", 1)[0].strip()
            return json.loads(json_str)
        except (json.JSONDecodeError, IndexError):
            pass

    start = content.find("{")
    end = content.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            return json.loads(content[start:end + 1])
        except json.JSONDecodeError:
            pass

    raise json.JSONDecodeError("No valid JSON object found", content, 0)


COMMON_PHRASES = {
    "maayong buntag": {
        "en": "Good morning.",
        "fil": "Magandang umaga.",
        "note": "A standard Cebuano/Bisaya morning greeting.",
    },
    "maayong hapon": {
        "en": "Good afternoon.",
        "fil": "Magandang hapon.",
        "note": "Used as an afternoon greeting.",
    },
    "maayong gabii": {
        "en": "Good evening.",
        "fil": "Magandang gabi.",
        "note": "Used as an evening greeting.",
    },
    "kumusta ka": {
        "en": "How are you?",
        "fil": "Kumusta ka?",
        "note": "A common casual greeting.",
    },
    "salamat": {
        "en": "Thank you.",
        "fil": "Salamat.",
        "note": "Used to express thanks.",
    },
}


def _normalize_text(text: str) -> str:
    return " ".join(text.lower().strip().replace("?", "").replace("!", "").split())


def _local_chat_response(message: str, proficiency_level: str) -> Dict[str, Any]:
    normalized = _normalize_text(message)
    phrase = COMMON_PHRASES.get(normalized)
    if phrase:
        return {
            "reply": (
                f"{message.capitalize()}! That means \"{phrase['en']}\" in English. "
                "You can reply with \"Maayong buntag pud\" to say \"Good morning too.\""
            ),
            "correction": None,
            "grammar_note": "Maayong means good, and buntag means morning.",
            "cultural_note": phrase["note"],
            "confidence": 0.9,
        }

    return {
        "reply": (
            "I can help with that, but I am not fully confident without the AI service right now. "
            "Try a short Bisaya phrase like \"maayong buntag\", \"kumusta ka\", or \"salamat\"."
        ),
        "correction": None,
        "grammar_note": None,
        "cultural_note": None,
        "confidence": 0.3,
    }


def _local_translate(text: str, target_lang: str) -> Optional[Dict[str, Any]]:
    normalized = _normalize_text(text)
    phrase = COMMON_PHRASES.get(normalized)
    if not phrase:
        return None

    target = target_lang.lower()
    if target in {"en", "english"}:
        translated = phrase["en"]
    elif target in {"fil", "filipino", "tl", "tagalog"}:
        translated = phrase["fil"]
    elif target in {"ceb", "bisaya", "cebuano"}:
        translated = text
    else:
        translated = phrase["en"]

    return {
        "translated_text": translated,
        "cultural_notes": phrase["note"],
        "alternatives": [],
        "confidence": 0.9,
    }


class LLMService:
    def __init__(self):
        self.client = None
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)
        self._bisaya_corpus_cache = {}

    def _get_client(self):
        if self.client is None:
            raise ValueError("OpenAI API key not configured. Set OPENAI_API_KEY in .env")
        return self.client

    def chat(self, message: str, conversation_history: List[Dict], proficiency_level: str = "beginner") -> Dict[str, Any]:
        messages = [
            {"role": "system", "content": BISAYA_SYSTEM_PROMPT + f"\nUser's proficiency level: {proficiency_level}"},
        ]
        messages.extend(conversation_history[-20:])
        messages.append({"role": "user", "content": message})

        try:
            response = self._get_client().chat.completions.create(
                model=settings.openai_model,
                messages=messages,
                temperature=0.2,
                max_tokens=500,
                response_format={"type": "json_object"},
            )
        except Exception:
            return _local_chat_response(message, proficiency_level)

        content = response.choices[0].message.content or "{}"
        try:
            result = _extract_json(content)
        except json.JSONDecodeError:
            result = {
                "reply": content,
                "correction": None,
                "grammar_note": None,
                "cultural_note": None,
                "confidence": 0.4,
            }

        return {
            "reply": result.get("reply", ""),
            "correction": result.get("correction"),
            "grammar_note": result.get("grammar_note"),
            "cultural_note": result.get("cultural_note"),
            "confidence": result.get("confidence", 0.0),
        }

    def translate(self, text: str, source_lang: str, target_lang: str) -> Dict[str, Any]:
        prompt = f"""Translate the following text from {source_lang} to {target_lang}.
Prioritize idiomatic meaning over word-for-word translation.
If Bisaya/Cebuano is involved, include regional or cultural context only when it is relevant and you are confident.
If the text is ambiguous, preserve the safest likely meaning and mention the ambiguity in cultural_notes.
Return only valid JSON: {{"translated_text": "...", "cultural_notes": "...", "alternatives": ["..."], "confidence": 0.85}}

Text: {text}"""

        local_result = _local_translate(text, target_lang)

        try:
            response = self._get_client().chat.completions.create(
                model=settings.openai_model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2,
                max_tokens=300,
                response_format={"type": "json_object"},
            )
        except Exception:
            if local_result:
                return local_result
            return {
                "translated_text": "",
                "cultural_notes": "Translation is unavailable because the AI service could not be reached.",
                "alternatives": [],
                "confidence": 0.0,
            }

        try:
            result = _extract_json(response.choices[0].message.content or "{}")
        except json.JSONDecodeError:
            result = {"translated_text": response.choices[0].message.content, "cultural_notes": None, "alternatives": []}

        return result

    def generate_cultural_note(self, word_or_phrase: str) -> Dict[str, Any]:
        prompt = f"""Provide a cultural context note for the Bisaya/Cebuano word or phrase: "{word_or_phrase}"
Explain when and how it is used in Visayan daily life, festivals, or social situations.
Avoid unsupported claims. If usage varies by region or context, say that clearly.
Return only valid JSON: {{"word_or_phrase": "...", "note": "...", "context": "...", "related_terms": ["..."], "category": "...", "confidence": 0.85}}"""

        response = self._get_client().chat.completions.create(
            model=settings.openai_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            response_format={"type": "json_object"},
        )

        try:
            return _extract_json(response.choices[0].message.content or "{}")
        except json.JSONDecodeError:
            return {"word_or_phrase": word_or_phrase, "note": response.choices[0].message.content, "context": "", "related_terms": [], "category": "general"}

    def generate_quiz(self, lesson_content: Dict, difficulty: str) -> List[Dict]:
        prompt = f"""Create 5 quiz questions based on this Bisaya lesson content.
Difficulty: {difficulty}
Lesson: {json.dumps(lesson_content)}

Return as JSON array: [{{"question": "...", "options": ["a", "b", "c", "d"], "correct_answer": 0, "explanation": "..."}}]"""

        response = self._get_client().chat.completions.create(
            model=settings.openai_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )

        try:
            return json.loads(response.choices[0].message.content)
        except json.JSONDecodeError:
            return []

    def grade_onboarding(self, answers: List[Dict]) -> Dict[str, Any]:
        prompt = f"""Grade this Bisaya proficiency onboarding quiz and determine the user's level.
Answers: {json.dumps(answers)}

Return as JSON: {{"score": 0.85, "proficiency_level": "beginner|conversational|near_fluent", "recommendations": ["..."], "analysis": "..."}}"""

        response = self._get_client().chat.completions.create(
            model=settings.openai_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )

        try:
            return json.loads(response.choices[0].message.content)
        except json.JSONDecodeError:
            return {"score": 0.5, "proficiency_level": "beginner", "recommendations": [], "analysis": ""}

    def evaluate_pronunciation(self, expected: str, transcription: str) -> Dict[str, Any]:
        prompt = f"""Compare the expected Bisaya phrase with what was transcribed from speech.
Expected: "{expected}"
Transcribed: "{transcription}"

Return JSON: {{"phoneme_scores": {{"overall": 0.85, "details": "..."}}, "feedback": "...", "correct_inline": "..."}}"""

        response = self._get_client().chat.completions.create(
            model=settings.openai_model,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
        )

        try:
            return json.loads(response.choices[0].message.content)
        except json.JSONDecodeError:
            return {"phoneme_scores": {"overall": 0.5}, "feedback": "Pronunciation needs practice.", "correct_inline": expected}


llm_service = LLMService()
