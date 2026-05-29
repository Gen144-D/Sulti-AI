export interface User {
  id: string;
  email?: string;
  username: string;
  native_language: string;
  proficiency_level: string;
  xp_points: number;
  streak_days: number;
  onboarding_completed: boolean;
  onboarding_score?: number;
  created_at: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  correction?: Correction | null;
  grammar_note?: string | null;
  cultural_note?: string | null;
  created_at: string;
}

export interface Correction {
  original: string;
  correction: string;
  explanation: string;
  grammar_rule: string;
}

export interface Conversation {
  id: string;
  title: string;
  language: string;
  is_active: boolean;
  messages: Message[];
  created_at: string;
  updated_at: string;
}

export interface ConversationListItem {
  id: string;
  title: string;
  message_count: number;
  last_message_at?: string;
  created_at: string;
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  difficulty: string;
  category: string;
  order_index: number;
  content: Record<string, any>;
  prerequisites: string[];
  cultural_notes: Record<string, any>[];
  vocabulary: Record<string, any>[];
}

export interface LessonProgress {
  id: string;
  lesson_id: string;
  lesson_title: string;
  status: 'not_started' | 'in_progress' | 'completed';
  score?: number;
  attempts: number;
  completed_at?: string;
}

export interface QuizResult {
  id: string;
  lesson_id: string;
  score: number;
  max_score: number;
  mistakes: Record<string, any>[];
  created_at: string;
}

export interface Achievement {
  id: string;
  achievement_type: string;
  title: string;
  description?: string;
  icon?: string;
  xp_reward: number;
  unlocked_at: string;
}

export interface ProgressSummary {
  total_xp: number;
  current_streak: number;
  lessons_completed: number;
  lessons_in_progress: number;
  average_score: number;
  total_conversations: number;
  total_practice_time_minutes: number;
}

export interface FluencyMap {
  categories: Record<string, {
    mastered: number;
    in_progress: number;
    not_started: number;
    total: number;
  }>;
}

export interface ReviewCard {
  id: string;
  front_text: string;
  back_text: string;
  context?: string;
  source_type: string;
  interval_days: number;
  next_review_date: string;
  repetitions: number;
}

export interface TranslationResult {
  original_text: string;
  translated_text: string;
  source_lang: string;
  target_lang: string;
  cultural_notes?: string;
  alternative_translations: string[];
}

export interface CulturalNote {
  word_or_phrase: string;
  note: string;
  context: string;
  related_terms: string[];
  category: string;
}
