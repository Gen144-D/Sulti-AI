export interface User {
  id: string;
  email?: string;
  username: string;
  nativeLanguage: string;
  proficiencyLevel: 'beginner' | 'conversational' | 'near_fluent';
  xpPoints: number;
  streakDays: number;
  onboardingCompleted: boolean;
  onboardingScore?: number;
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  language: string;
  messages: Message[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  correction?: Correction;
  grammarNote?: string;
  culturalNote?: string;
  createdAt: string;
}

export interface Correction {
  original: string;
  correction: string;
  explanation: string;
  grammarRule: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'conversational' | 'near_fluent';
  category: string;
  orderIndex: number;
  content: Record<string, any>;
  prerequisites: string[];
  culturalNotes: CulturalNote[];
  vocabulary: VocabularyItem[];
}

export interface VocabularyItem {
  ceb: string;
  en: string;
  pos?: string;
}

export interface CulturalNote {
  text: string;
  category?: string;
}

export interface LessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  score?: number;
  attempts: number;
  completedAt?: string;
}

export interface QuizResult {
  id: string;
  userId: string;
  lessonId: string;
  score: number;
  maxScore: number;
  answers: Record<string, any>[];
  mistakes: Mistake[];
  createdAt: string;
}

export interface Mistake {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  explanation?: string;
}

export interface Achievement {
  id: string;
  userId: string;
  achievementType: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  unlockedAt: string;
}

export interface ReviewCard {
  id: string;
  userId: string;
  sourceType: 'quiz_mistake' | 'conversation' | 'manual';
  sourceId?: string;
  frontText: string;
  backText: string;
  context?: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewDate: string;
}

export interface Translation {
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  culturalNotes?: string;
  alternativeTranslations: string[];
}

export interface PronunciationScore {
  overallScore: number;
  phonemeScores: Record<string, number>;
  feedback: string;
  correctAudioUrl?: string;
}

export interface ProgressSummary {
  totalXp: number;
  currentStreak: number;
  lessonsCompleted: number;
  lessonsInProgress: number;
  averageScore: number;
  totalConversations: number;
  totalPracticeTimeMinutes: number;
}

export interface FluencyMap {
  categories: Record<string, {
    mastered: number;
    inProgress: number;
    notStarted: number;
    total: number;
  }>;
}

export interface OnboardingQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface OnboardingResult {
  score: number;
  proficiencyLevel: 'beginner' | 'conversational' | 'near_fluent';
  recommendations: string[];
}
