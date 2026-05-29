import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, Alert,
} from 'react-native';
import { colors, spacing, typography } from '../navigation/theme';
import { api } from '../services/api';
import { useAuth } from '../store/AuthContext';

const questions = [
  {
    question: 'How would you say "Good morning" in Bisaya?',
    options: ['Maayong buntag', 'Maayong gabii', 'Kumusta ka', 'Salamat'],
    correct: 0,
  },
  {
    question: 'What does "Salamat" mean?',
    options: ['Hello', 'Goodbye', 'Thank you', 'Please'],
    correct: 2,
  },
  {
    question: 'What number is "tulo" in Bisaya?',
    options: ['One', 'Two', 'Three', 'Four'],
    correct: 2,
  },
  {
    question: 'How do you say "How are you?" in Bisaya?',
    options: ['Asa ka', 'Kumusta ka', 'Unsa ni', 'Pila ni'],
    correct: 1,
  },
  {
    question: 'What is Bisaya for "water"?',
    options: ['Pagkaon', 'Tubig', 'Bugas', 'Manok'],
    correct: 1,
  },
];

export default function OnboardingScreen() {
  const { refreshUser } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleAnswer(optionIndex: number) {
    const q = questions[currentQuestion];
    const isCorrect = optionIndex === q.correct;
    const answer = {
      question: q.question,
      user_answer: q.options[optionIndex],
      correct_answer: q.options[q.correct],
      is_correct: isCorrect,
    };

    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setLoading(true);
      try {
        await api.completeOnboarding(newAnswers);
        await refreshUser();
      } catch (err: any) {
        Alert.alert('Error', 'Failed to submit onboarding test');
      } finally {
        setLoading(false);
      }
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: spacing.md, color: colors.textSecondary }}>
          Evaluating your Bisaya level...
        </Text>
      </View>
    );
  }

  const q = questions[currentQuestion];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Proficiency Test</Text>
        <Text style={styles.subtitle}>Question {currentQuestion + 1} of {questions.length}</Text>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((currentQuestion + 1) / questions.length) * 100}%` }]} />
      </View>

      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{q.question}</Text>

        {q.options.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={styles.option}
            onPress={() => handleAnswer(index)}
          >
            <Text style={styles.optionText}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  header: { paddingTop: spacing.xl, paddingHorizontal: spacing.lg, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  progressBar: {
    height: 6, backgroundColor: colors.border, borderRadius: 3,
    margin: spacing.lg, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  questionCard: {
    backgroundColor: colors.surface, borderRadius: 16,
    padding: spacing.lg, margin: spacing.lg, marginTop: 0,
    boxShadow: '0px 2px 10px rgba(0,0,0,0.05)', elevation: 2,
  },
  questionText: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: spacing.lg },
  option: {
    backgroundColor: colors.background, borderRadius: 12,
    padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  optionText: { fontSize: 16, color: colors.text },
});
