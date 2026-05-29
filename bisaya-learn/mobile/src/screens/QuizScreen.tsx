import React, { useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { colors, spacing } from '../navigation/theme';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: { params: { lessonId: string } };
};

export default function QuizScreen({ navigation, route }: Props) {
  const { lessonId } = route.params;
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<any[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    loadQuiz();
  }, [lessonId]);

  async function loadQuiz() {
    try {
      const data = await api.generateQuiz(lessonId);
      setQuestions(data);
    } catch {
      Alert.alert('Error', 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  }

  async function handleAnswer() {
    if (selectedOption === null) return;

    const q = questions[currentQ];
    const isCorrect = selectedOption === q.correct_answer;
    const answer = {
      question: q.question,
      user_answer: q.options[selectedOption],
      correct_answer: q.options[q.correct_answer],
      is_correct: isCorrect,
      explanation: q.explanation,
    };

    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setSubmitting(true);
      try {
        const res = await api.submitQuiz(lessonId, newAnswers);
        setResult(res);
      } catch {
        Alert.alert('Error', 'Failed to submit quiz');
      } finally {
        setSubmitting(false);
      }
    }
  }

  if (loading) {
    return (
      <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
    );
  }

  if (result) {
    const percentage = Math.round((result.score / result.max_score) * 100);
    return (
      <ScrollView style={styles.container}>
        <View style={styles.resultCard}>
          <Text style={styles.resultEmoji}>{percentage >= 80 ? '🎉' : percentage >= 50 ? '👍' : '💪'}</Text>
          <Text style={styles.resultScore}>{percentage}%</Text>
          <Text style={styles.resultLabel}>
            {percentage >= 80 ? 'Great job!' : percentage >= 50 ? 'Keep practicing!' : 'Review and try again!'}
          </Text>
          <Text style={styles.resultDetail}>
            {result.score} / {result.max_score} correct
          </Text>

          {result.mistakes?.length > 0 && (
            <View style={styles.mistakesSection}>
              <Text style={styles.mistakesTitle}>Review Mistakes:</Text>
              {result.mistakes.map((m: any, i: number) => (
                <View key={i} style={styles.mistakeItem}>
                  <Text style={styles.mistakeQ}>{m.question}</Text>
                  <Text style={styles.mistakeYour}>Your answer: {m.user_answer}</Text>
                  <Text style={styles.mistakeCorrect}>Correct: {m.correct_answer}</Text>
                </View>
              ))}
            </View>
          )}

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.doneBtnText}>Back to Lesson</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.textSecondary }}>No questions available</Text>
        <TouchableOpacity style={styles.doneBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.doneBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const q = questions[currentQ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${((currentQ + 1) / questions.length) * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>Question {currentQ + 1} of {questions.length}</Text>

      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{q.question}</Text>

        {q.options?.map((option: string, index: number) => (
          <TouchableOpacity
            key={index}
            style={[styles.option, selectedOption === index && styles.optionSelected]}
            onPress={() => setSelectedOption(index)}
          >
            <Text style={[styles.optionText, selectedOption === index && styles.optionTextSelected]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.submitBtn, selectedOption === null && styles.submitBtnDisabled]}
          onPress={handleAnswer}
          disabled={selectedOption === null || submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>
              {currentQ < questions.length - 1 ? 'Next' : 'Submit Quiz'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  progressBar: { height: 6, backgroundColor: colors.border, borderRadius: 3, margin: spacing.lg, marginBottom: spacing.xs, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  progressText: { textAlign: 'center', fontSize: 13, color: colors.textSecondary, marginBottom: spacing.md },
  questionCard: { backgroundColor: colors.surface, borderRadius: 16, padding: spacing.lg, margin: spacing.lg, marginTop: 0, boxShadow: '0px 2px 10px rgba(0,0,0,0.05)', elevation: 2 },
  questionText: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: spacing.lg, lineHeight: 26 },
  option: { backgroundColor: colors.background, borderRadius: 12, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 2, borderColor: colors.border },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
  optionText: { fontSize: 16, color: colors.text },
  optionTextSelected: { color: colors.primary, fontWeight: '600' },
  submitBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resultCard: { alignItems: 'center', padding: spacing.xl, margin: spacing.lg, backgroundColor: colors.surface, borderRadius: 16, boxShadow: '0px 2px 10px rgba(0,0,0,0.05)', elevation: 2 },
  resultEmoji: { fontSize: 48, marginBottom: spacing.md },
  resultScore: { fontSize: 48, fontWeight: '700', color: colors.text },
  resultLabel: { fontSize: 18, color: colors.textSecondary, marginTop: spacing.sm },
  resultDetail: { fontSize: 14, color: colors.textSecondary, marginTop: spacing.xs },
  mistakesSection: { width: '100%', marginTop: spacing.lg },
  mistakesTitle: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  mistakeItem: { backgroundColor: '#fff3cd', borderRadius: 8, padding: spacing.sm, marginBottom: spacing.sm },
  mistakeQ: { fontSize: 14, fontWeight: '600', color: '#856404' },
  mistakeYour: { fontSize: 13, color: '#856404', marginTop: 2 },
  mistakeCorrect: { fontSize: 13, color: colors.success, fontWeight: '600', marginTop: 2 },
  doneBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: spacing.md, alignItems: 'center', marginTop: spacing.lg, width: '100%' },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
