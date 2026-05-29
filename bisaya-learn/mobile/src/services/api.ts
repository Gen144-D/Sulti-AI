import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const API_HOST = __DEV__
  ? Platform.OS === 'android' ? '10.0.2.2' : 'localhost'
  : 'api.SultiAI.app';
const API_BASE_URL = __DEV__
  ? `http://${API_HOST}:8000/api/v1`
  : `https://${API_HOST}/api/v1`;

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });

    this.client.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  setToken(token: string) {
    AsyncStorage.setItem('auth_token', token);
  }

  clearToken() {
    AsyncStorage.removeItem('auth_token');
  }

  // Auth
  async register(username: string, password: string, email?: string) {
    const { data } = await this.client.post('/auth/register', {
      username, password, email,
    });
    this.setToken(data.access_token);
    return data;
  }

  async login(username: string, password: string) {
    const { data } = await this.client.post('/auth/login', { username, password });
    this.setToken(data.access_token);
    return data;
  }

  async getMe() {
    const { data } = await this.client.get('/auth/me');
    return data;
  }

  async completeOnboarding(answers: any[]) {
    const { data } = await this.client.post('/auth/onboarding', { answers });
    return data;
  }

  // Conversations
  async getConversations() {
    const { data } = await this.client.get('/conversations');
    return data;
  }

  async getConversation(id: string) {
    const { data } = await this.client.get(`/conversations/${id}`);
    return data;
  }

  async chat(message: string, conversationId?: string) {
    const { data } = await this.client.post('/conversations/chat', {
      message, conversation_id: conversationId,
    });
    return data;
  }

  // Lessons
  async getLessons(category?: string, difficulty?: string) {
    const params: any = {};
    if (category) params.category = category;
    if (difficulty) params.difficulty = difficulty;
    const { data } = await this.client.get('/lessons', { params });
    return data;
  }

  async getRecommendedLesson() {
    const { data } = await this.client.get('/lessons/recommended');
    return data;
  }

  async getLesson(id: string) {
    const { data } = await this.client.get(`/lessons/${id}`);
    return data;
  }

  async getLessonProgress(lessonId: string) {
    const { data } = await this.client.get(`/lessons/${lessonId}/progress`);
    return data;
  }

  async startLesson(id: string) {
    const { data } = await this.client.post(`/lessons/${id}/start`);
    return data;
  }

  async generateQuiz(lessonId: string) {
    const { data } = await this.client.post(`/lessons/${lessonId}/quiz`);
    return data;
  }

  async submitQuiz(lessonId: string, answers: any[]) {
    const { data } = await this.client.post(`/lessons/${lessonId}/submit`, { answers });
    return data;
  }

  // Progress
  async getProgressSummary() {
    const { data } = await this.client.get('/progress/summary');
    return data;
  }

  async getStreak() {
    const { data } = await this.client.get('/progress/streak');
    return data;
  }

  async getAchievements() {
    const { data } = await this.client.get('/progress/achievements');
    return data;
  }

  async getFluencyMap() {
    const { data } = await this.client.get('/progress/fluency-map');
    return data;
  }

  // Translation
  async translate(text: string, targetLang: string = 'en', sourceLang: string = 'auto') {
    const { data } = await this.client.post('/translate', {
      text, source_lang: sourceLang, target_lang: targetLang,
    });
    return data;
  }

  // Speech
  async scorePronunciation(audioBase64: string, expectedText: string) {
    const { data } = await this.client.post('/speech/pronounce', {
      audio_base64: audioBase64,
      expected_text: expectedText,
    });
    return data;
  }

  async synthesizeSpeech(text: string) {
    const { data } = await this.client.post('/speech/synthesize', { text });
    return data;
  }

  // Review
  async getReviewCards(limit: number = 20) {
    const { data } = await this.client.get(`/review/cards?limit=${limit}`);
    return data;
  }

  async respondCard(cardId: string, quality: number) {
    const { data } = await this.client.post('/review/cards/respond', {
      card_id: cardId,
      quality,
    });
    return data;
  }

  // Cultural Notes
  async getCulturalNote(wordOrPhrase: string) {
    const { data } = await this.client.post('/cultural/notes', {
      word_or_phrase: wordOrPhrase,
    });
    return data;
  }

  // Health
  async health() {
    const { data } = await this.client.get('/health');
    return data;
  }
}

export const api = new ApiService();
