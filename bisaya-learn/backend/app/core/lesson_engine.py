import json
from typing import List, Dict, Optional
from sqlalchemy.orm import Session

from app.models.lesson import Lesson, LessonProgress, QuizResult
from app.models.user import User
from app.core.llm import llm_service

LESSON_CATEGORIES = [
    "greetings",
    "numbers",
    "common_phrases",
    "food_drink",
    "family",
    "directions",
    "shopping",
    "weather",
    "time_dates",
    "daily_routine",
    "describing_people",
    "emotions",
    "travel",
    "festivals_culture",
    "storytelling",
    "idioms",
]

DIFFICULTIES = {
    "beginner": ["greetings", "numbers", "common_phrases", "food_drink"],
    "conversational": ["family", "directions", "shopping", "weather", "time_dates", "daily_routine"],
    "near_fluent": ["describing_people", "emotions", "travel", "festivals_culture", "storytelling", "idioms"],
}


class LessonEngine:
    def __init__(self):
        pass

    def seed_lessons(self, db: Session):
        existing = db.query(Lesson).count()
        if existing > 0:
            return

        lessons_data = [
            {
                "title": "Mga Pagtimbaya (Greetings)",
                "description": "Learn common Bisaya greetings and introductions",
                "difficulty": "beginner",
                "category": "greetings",
                "order_index": 1,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "Maayong buntag", "en": "Good morning"},
                            {"ceb": "Maayong udto", "en": "Good noon"},
                            {"ceb": "Maayong hapon", "en": "Good afternoon"},
                            {"ceb": "Maayong gabii", "en": "Good evening"},
                            {"ceb": "Kumusta ka?", "en": "How are you?"},
                            {"ceb": "Maayo man", "en": "I'm fine"},
                            {"ceb": "Salamat", "en": "Thank you"},
                            {"ceb": "Palihug", "en": "Please"},
                        ]},
                        {"type": "dialogue", "text": "A: Maayong buntag! Kumusta ka?\nB: Maayong buntag! Maayo man, salamat. Ikaw?\nA: Maayo sab. Salamat."},
                        {"type": "grammar", "text": "In Bisaya, 'Maayong' changes based on time of day. The root word 'maayo' means 'good'. Word order is typically Verb-Subject-Object."},
                    ]
                },
                "prerequisites": [],
                "cultural_notes": [{"text": "Bisaya greetings often include asking about family. 'Kumusta ka' is casual; for elders use 'Kumusta po kayo'."}],
                "vocabulary": [
                    {"ceb": "Maayong buntag", "en": "Good morning", "pos": "phrase"},
                    {"ceb": "Kumusta", "en": "How are / Hello", "pos": "greeting"},
                    {"ceb": "Salamat", "en": "Thank you", "pos": "interjection"},
                ],
            },
            {
                "title": "Mga Numero (Numbers)",
                "description": "Count from 1 to 100 in Bisaya",
                "difficulty": "beginner",
                "category": "numbers",
                "order_index": 2,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "usa", "en": "one"},
                            {"ceb": "duha", "en": "two"},
                            {"ceb": "tulo", "en": "three"},
                            {"ceb": "upat", "en": "four"},
                            {"ceb": "lima", "en": "five"},
                            {"ceb": "unom", "en": "six"},
                            {"ceb": "pito", "en": "seven"},
                            {"ceb": "walo", "en": "eight"},
                            {"ceb": "siyam", "en": "nine"},
                            {"ceb": "napulo", "en": "ten"},
                        ]},
                        {"type": "grammar", "text": "For 11-19: napulo'g usa (11), napulo'g duha (12). For tens: kawhaan (20), katloan (30), kap-atan (40), etc."},
                    ]
                },
                "prerequisites": ["greetings"],
                "cultural_notes": [{"text": "Bisaya numbers are used in markets. Spanish-derived numbers (uno, dos, tres) are also commonly used in daily life."}],
                "vocabulary": [
                    {"ceb": "usa", "en": "one", "pos": "num"},
                    {"ceb": "duha", "en": "two", "pos": "num"},
                    {"ceb": "napulo", "en": "ten", "pos": "num"},
                ],
            },
            {
                "title": "Common Expressions",
                "description": "Everyday Bisaya phrases for daily conversation",
                "difficulty": "beginner",
                "category": "common_phrases",
                "order_index": 3,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "Unsa'y imong pangalan?", "en": "What is your name?"},
                            {"ceb": "Ako si...", "en": "I am..."},
                            {"ceb": "Taga-asa ka?", "en": "Where are you from?"},
                            {"ceb": "Taga-Maynila ko", "en": "I'm from Manila"},
                            {"ceb": "Pila ni?", "en": "How much is this?"},
                            {"ceb": "Asa ang...?", "en": "Where is...?"},
                            {"ceb": "Gutom ko", "en": "I'm hungry"},
                            {"ceb": "Gikapoy ko", "en": "I'm tired"},
                        ]},
                        {"type": "dialogue", "text": "A: Unsa'y imong pangalan?\nB: Ako si Maria. Ikaw?\nA: Ako si Juan. Taga-asa ka?\nB: Taga-Cebu ko."},
                    ]
                },
                "prerequisites": ["greetings"],
                "cultural_notes": [{"text": "Bisaya speakers often drop subject pronouns when context is clear. 'Moadto ko sa merkado' (I will go to the market) vs 'Ako moadto sa merkado'."}],
                "vocabulary": [
                    {"ceb": "Unsa", "en": "What", "pos": "interrogative"},
                    {"ceb": "Asa", "en": "Where", "pos": "interrogative"},
                    {"ceb": "Pila", "en": "How much", "pos": "interrogative"},
                ],
            },
            {
                "title": "Pagkaon ug Ilimnon (Food & Drink)",
                "description": "Order food and drinks in Bisaya",
                "difficulty": "beginner",
                "category": "food_drink",
                "order_index": 4,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "pagkaon", "en": "food"},
                            {"ceb": "ilimnon", "en": "drink"},
                            {"ceb": "tubig", "en": "water"},
                            {"ceb": "bugas", "en": "rice"},
                            {"ceb": "manok", "en": "chicken"},
                            {"ceb": "baboy", "en": "pork"},
                            {"ceb": "isda", "en": "fish"},
                            {"ceb": "mangaon ta", "en": "let's eat"},
                        ]},
                        {"type": "dialogue", "text": "A: Mangaon ta?\nB: Sige. Asa ta?\nA: Sa carenderia. Lami ilang lechon.\nB: Sige, adto ta."},
                    ]
                },
                "prerequisites": ["common_phrases"],
                "cultural_notes": [{"text": "Eating together ('sabay-sabay') is important in Visayan culture. 'Carenderia' is a small local eatery. 'Lami' means delicious."}],
                "vocabulary": [
                    {"ceb": "pagkaon", "en": "food", "pos": "noun"},
                    {"ceb": "lami", "en": "delicious", "pos": "adj"},
                    {"ceb": "mangaon", "en": "to eat", "pos": "verb"},
                ],
            },
            {
                "title": "Pamilya (Family)",
                "description": "Describe your family members in Bisaya",
                "difficulty": "conversational",
                "category": "family",
                "order_index": 5,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "pamilya", "en": "family"},
                            {"ceb": "ginikanan", "en": "parents"},
                            {"ceb": "amahan / papa", "en": "father"},
                            {"ceb": "inahan / mama", "en": "mother"},
                            {"ceb": "igsoon", "en": "sibling"},
                            {"ceb": "manghud", "en": "younger sibling"},
                            {"ceb": "kuya / manong", "en": "older brother"},
                            {"ceb": "ate / manang", "en": "older sister"},
                        ]},
                        {"type": "grammar", "text": "Possession: 'akong' (my), 'imong' (your). E.g. 'Akong igsoon' (My sibling). Bisaya uses 'si' for proper nouns: 'Si Maria akong igsoon'."},
                    ]
                },
                "prerequisites": ["common_phrases"],
                "cultural_notes": [{"text": "Family hierarchy is important. Use 'kuya'/'ate' for older siblings and even older friends/acquaintances as a sign of respect."}],
                "vocabulary": [],
            },
            {
                "title": "Mga Emosyon (Emotions)",
                "description": "Express feelings and emotions in Bisaya",
                "difficulty": "near_fluent",
                "category": "emotions",
                "order_index": 11,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "malipayon", "en": "happy"},
                            {"ceb": "masulub-on", "en": "sad"},
                            {"ceb": "nasuko", "en": "angry"},
                            {"ceb": "nahadlok", "en": "afraid"},
                            {"ceb": "naguol", "en": "worried/sad"},
                            {"ceb": "gikulbaan", "en": "nervous"},
                            {"ceb": "nahibulong", "en": "amazed/confused"},
                        ]},
                        {"type": "grammar", "text": "Emotions use the prefix 'ma-', 'na-', or 'gi-'. 'Ma-': potential state. 'Na-': current state. 'Gi-': passive. 'Nalipay ko' = I'm happy (currently). 'Malipay ko' = I will be happy."},
                    ]
                },
                "prerequisites": ["common_phrases"],
                "cultural_notes": [{"text": "Bisaya speakers may express emotions indirectly. 'Naguol' implies deep sadness. 'Gikulbaan' literally means 'feeling gall bladder' — a unique Bisaya idiom for nervousness."}],
                "vocabulary": [],
            },
            {
                "title": "Mga Panultihon (Idioms)",
                "description": "Master Bisaya idiomatic expressions and proverbs",
                "difficulty": "near_fluent",
                "category": "idioms",
                "order_index": 15,
                "content": {
                    "sections": [
                        {"type": "vocabulary", "items": [
                            {"ceb": "Daghang salamat", "en": "Many thanks (idiom: 'many thanks')"},
                            {"ceb": "Hinaot unta", "en": "Hopefully / I wish (used in blessings)"},
                            {"ceb": "Walay sapayan", "en": "You're welcome / No problem"},
                            {"ceb": "Mag-amping", "en": "Take care (common farewell)"},
                            {"ceb": "Sige lang", "en": "It's okay / Just go on (very common)"},
                            {"ceb": "Agwanta lang", "en": "Just endure / Be patient"},
                            {"ceb": "Daghan pa ugma", "en": "There's more tomorrow (optimistic)"},
                            {"ceb": "Giinom na ang tubig", "en": "What's done is done (lit: water has been drunk)"},
                        ]},
                        {"type": "explanation", "text": "Bisaya idioms often use everyday objects. 'Gihinloan ang kan-anan' (cleaning the dining area) = fixing a mess. 'Nagdala og bugas' (carrying rice) = being the breadwinner."},
                    ]
                },
                "prerequisites": ["emotions"],
                "cultural_notes": [{"text": "Proverbs (panultihon) are used by elders to teach life lessons. 'Ang dili kahibalo moliko, dili makaabot sa kinatumyan' - Those who don't know how to bend won't reach the top."}],
                "vocabulary": [],
            },
        ]

        for lesson_data in lessons_data:
            lesson = Lesson(**lesson_data)
            db.add(lesson)
        db.commit()

    def get_recommended_lesson(self, user: User, db: Session) -> dict:
        user_level = user.proficiency_level or "beginner"

        completed_lessons = db.query(LessonProgress).filter(
            LessonProgress.user_id == user.id,
            LessonProgress.status == "completed"
        ).all()
        completed_ids = {lp.lesson_id for lp in completed_lessons}

        in_progress = db.query(LessonProgress).filter(
            LessonProgress.user_id == user.id,
            LessonProgress.status == "in_progress"
        ).first()

        if in_progress:
            lesson = db.query(Lesson).filter(Lesson.id == in_progress.lesson_id).first()
            if lesson:
                return {"next_lesson": lesson, "review_lessons": []}

        available = db.query(Lesson).filter(
            Lesson.difficulty == user_level,
            ~Lesson.id.in_(completed_ids) if completed_ids else True
        ).order_by(Lesson.order_index).all()

        if not available:
            levels = ["beginner", "conversational", "near_fluent"]
            idx = levels.index(user_level) if user_level in levels else 0
            for level in levels[idx:]:
                available = db.query(Lesson).filter(
                    Lesson.difficulty == level,
                    ~Lesson.id.in_(completed_ids) if completed_ids else True
                ).order_by(Lesson.order_index).all()
                if available:
                    break

        next_lesson = available[0] if available else None

        review_lessons = []
        low_score_progress = db.query(LessonProgress).filter(
            LessonProgress.user_id == user.id,
            LessonProgress.score < 0.7,
            LessonProgress.score.isnot(None)
        ).all()
        for lp in low_score_progress[:3]:
            lesson = db.query(Lesson).filter(Lesson.id == lp.lesson_id).first()
            if lesson:
                review_lessons.append(lesson)

        return {"next_lesson": next_lesson, "review_lessons": review_lessons}

    def generate_lesson_quiz(self, lesson: Lesson) -> list:
        return llm_service.generate_quiz(lesson.content, lesson.difficulty)

    def evaluate_quiz(self, lesson_content: dict, answers: list) -> dict:
        correct = 0
        total = len(answers)
        mistakes = []

        for answer in answers:
            if answer.get("is_correct"):
                correct += 1
            else:
                mistakes.append({
                    "question": answer.get("question", ""),
                    "user_answer": answer.get("user_answer", ""),
                    "correct_answer": answer.get("correct_answer", ""),
                })

        score = correct / total if total > 0 else 0
        return {"score": score, "max_score": total, "mistakes": mistakes}


lesson_engine = LessonEngine()
