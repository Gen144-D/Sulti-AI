# SultiAI

**AI-powered Bisaya (Cebuano) language learning platform**

SultiAI is a full-stack language learning application that helps users learn Bisaya through conversational AI, adaptive lessons, pronunciation practice, and gamified progress tracking.

## Features

- **AI Conversation Partner** — Chat with an LLM that understands Bisaya context, corrects mistakes inline, and explains grammar naturally
- **Speech Recognition & Feedback** — Speak Bisaya phrases and get pronunciation scoring with phonetic analysis
- **Adaptive Lesson Engine** — Curriculum adjusts difficulty based on quiz results; beginners start with greetings, advanced learners tackle idioms
- **Bisaya ↔ English/Filipino Translator** — On-demand translation with cultural context notes and idiomatic equivalents
- **Progress Tracker & Gamification** — Daily streaks, XP points, achievements, and a visual fluency map
- **Pronunciation Drill Mode** — Isolated word/phrase drills with listen-repeat-score flow
- **Proficiency Onboarding Test** — Adaptive quiz at first launch to place users at the right level
- **Spaced Repetition Review** — Mistakes resurface automatically in review decks
- **Cultural Context Layer** — LLM-generated cultural notes tied to vocabulary

## Architecture

```
bisaya-learn/
├── backend/          # FastAPI Python backend
│   ├── app/
│   │   ├── core/     # Business logic (LLM, speech, lesson engine, progress)
│   │   ├── models/   # SQLAlchemy ORM models
│   │   ├── routes/   # API route handlers
│   │   └── schemas/  # Pydantic request/response schemas
│   ├── alembic/      # Database migrations
│   └── tests/        # Test suite
├── mobile/           # React Native (Expo) mobile app
│   └── src/
│       ├── screens/  # All app screens
│       ├── components/  # Reusable components
│       ├── services/    # API client
│       ├── store/       # State management
│       └── navigation/  # Navigation config
├── shared/           # Shared TypeScript types
└── docker-compose.yml
```

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 20+
- (Optional) OpenAI API key for LLM features

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set OpenAI key (optional, for LLM features)
# set OPENAI_API_KEY=your-key-here

uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000` with interactive docs at `http://localhost:8000/docs`.

### Mobile Setup

```bash
cd mobile
npm install
npx expo start
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/auth/register` | POST | Register new user |
| `/api/v1/auth/login` | POST | Login |
| `/api/v1/auth/me` | GET | Get current user |
| `/api/v1/auth/onboarding` | POST | Submit proficiency test |
| `/api/v1/conversations/chat` | POST | Chat with AI tutor |
| `/api/v1/conversations/` | GET | List conversations |
| `/api/v1/lessons/` | GET | List lessons |
| `/api/v1/lessons/recommended` | GET | Get recommended lesson |
| `/api/v1/lessons/:id/quiz` | POST | Generate quiz |
| `/api/v1/lessons/:id/submit` | POST | Submit quiz answers |
| `/api/v1/progress/summary` | GET | Get progress summary |
| `/api/v1/progress/achievements` | GET | List achievements |
| `/api/v1/progress/fluency-map` | GET | Get fluency map |
| `/api/v1/translate/` | POST | Translate text |
| `/api/v1/speech/pronounce` | POST | Score pronunciation |
| `/api/v1/speech/synthesize` | POST | Text-to-speech |
| `/api/v1/review/cards` | GET | Get due review cards |
| `/api/v1/review/cards/respond` | POST | Respond to card |
| `/api/v1/cultural/notes` | POST | Get cultural notes |

## Tech Stack

- **Backend**: Python FastAPI, SQLAlchemy, SQLite, OpenAI API
- **Mobile**: React Native, Expo, React Navigation, Axios
- **Infrastructure**: Docker, Docker Compose

## License

MIT
