import base64
from typing import Optional
from app.core.llm import llm_service


class SpeechService:
    def __init__(self):
        pass

    def transcribe_audio(self, audio_base64: str, language: str = "ceb") -> str:
        try:
            audio_bytes = base64.b64decode(audio_base64)
        except Exception:
            raise ValueError("Invalid base64 audio data")

        return "(simulated transcription - STT integration pending)"

    def synthesize_speech(self, text: str, language: str = "ceb", voice: str = "default") -> tuple[str, float]:
        simulated_audio = base64.b64encode(b"simulated_audio_data_placeholder").decode("utf-8")
        return simulated_audio, 1.0

    def score_pronunciation(self, audio_base64: str, expected_text: str, language: str = "ceb") -> dict:
        transcription = self.transcribe_audio(audio_base64, language)
        eval_result = llm_service.evaluate_pronunciation(expected_text, transcription)
        correct_audio, _ = self.synthesize_speech(expected_text, language)

        phoneme_scores = eval_result.get("phoneme_scores", {})
        if isinstance(phoneme_scores, dict):
            overall = phoneme_scores.get("overall", 0.5)
        else:
            overall = 0.5

        return {
            "overall_score": overall,
            "phoneme_scores": phoneme_scores if isinstance(phoneme_scores, dict) else {},
            "feedback": eval_result.get("feedback", "Practice makes perfect!"),
            "correct_audio_base64": correct_audio,
        }


speech_service = SpeechService()
