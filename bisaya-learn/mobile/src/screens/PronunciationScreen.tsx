import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator,
} from 'react-native';
import { api } from '../services/api';
import { colors, spacing } from '../navigation/theme';

const DRILL_PHRASES = [
  { ceb: 'Maayong buntag', en: 'Good morning' },
  { ceb: 'Kumusta ka', en: 'How are you?' },
  { ceb: 'Salamat kaayo', en: 'Thank you very much' },
  { ceb: 'Palihug', en: 'Please' },
  { ceb: 'Maayo man', en: 'I\'m fine' },
  { ceb: 'Taga-asa ka', en: 'Where are you from?' },
  { ceb: 'Gutom ko', en: 'I\'m hungry' },
  { ceb: 'Lami kaayo', en: 'Very delicious' },
];

export default function PronunciationScreen() {
  const [currentPhrase, setCurrentPhrase] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const phrase = DRILL_PHRASES[currentPhrase];

  async function handleRecord() {
    setIsRecording(true);
    setScore(null);
    setFeedback(null);

    setTimeout(async () => {
      setIsRecording(false);
      setLoading(true);

      try {
        const result = await api.scorePronunciation(
          'simulated_audio_base64',
          phrase.ceb
        );
        setScore(result.overall_score);
        setFeedback(result.feedback);
      } catch {
        setScore(0.5);
        setFeedback('Recording feature requires microphone access. This is a simulation.');
      } finally {
        setLoading(false);
      }
    }, 2000);
  }

  function handleNext() {
    setCurrentPhrase((currentPhrase + 1) % DRILL_PHRASES.length);
    setScore(null);
    setFeedback(null);
  }

  function getScoreColor(s: number) {
    if (s >= 0.8) return colors.success;
    if (s >= 0.5) return colors.warning;
    return colors.error;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.phraseLabel}>Say this in Bisaya:</Text>
        <Text style={styles.cebPhrase}>{phrase.ceb}</Text>
        <Text style={styles.enPhrase}>{phrase.en}</Text>
      </View>

      <TouchableOpacity
        style={[styles.recordBtn, isRecording && styles.recordingBtn]}
        onPress={handleRecord}
        disabled={isRecording || loading}
      >
        <Text style={styles.recordBtnText}>
          {isRecording ? '🔴 Recording...' : '🎤 Tap to Speak'}
        </Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />}

      {score !== null && (
        <View style={[styles.scoreCard, { borderLeftColor: getScoreColor(score) }]}>
          <Text style={styles.scoreTitle}>Pronunciation Score</Text>
          <Text style={[styles.scoreValue, { color: getScoreColor(score) }]}>
            {Math.round(score * 100)}%
          </Text>
          {feedback && <Text style={styles.feedbackText}>{feedback}</Text>}

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>Next Phrase →</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>💡 Bisaya Pronunciation Tips</Text>
        <Text style={styles.tipText}>• The glottal stop (') is important: "kuha" vs "kuha'"</Text>
        <Text style={styles.tipText}>• 'K' is pronounced like a hard 'c' in "cat"</Text>
        <Text style={styles.tipText}>• 'Ng' is like in "sing" but at the start of words too</Text>
        <Text style={styles.tipText}>• Rolled 'r' is used in some dialects</Text>
        <Text style={styles.tipText}>• Vowels are pure: a (ah), e (eh), i (ee), o (oh), u (oo)</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl,
    margin: spacing.lg, alignItems: 'center', boxShadow: '0px 2px 10px rgba(0,0,0,0.05)', elevation: 2,
  },
  phraseLabel: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.sm },
  cebPhrase: { fontSize: 28, fontWeight: '700', color: colors.text, textAlign: 'center', marginBottom: spacing.xs },
  enPhrase: { fontSize: 16, color: colors.textSecondary, fontStyle: 'italic' },
  recordBtn: {
    backgroundColor: colors.bisaya, marginHorizontal: spacing.lg, padding: spacing.lg,
    borderRadius: 16, alignItems: 'center', boxShadow: '0px 2px 10px rgba(0,0,0,0.1)', elevation: 3,
  },
  recordingBtn: { backgroundColor: colors.error, transform: [{ scale: 1.05 }] },
  recordBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  scoreCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg,
    margin: spacing.lg, borderLeftWidth: 4, boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1,
  },
  scoreTitle: { fontSize: 14, color: colors.textSecondary },
  scoreValue: { fontSize: 36, fontWeight: '700', marginTop: spacing.xs },
  feedbackText: { fontSize: 14, color: colors.text, marginTop: spacing.sm, lineHeight: 20 },
  nextBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: spacing.md, alignItems: 'center', marginTop: spacing.md },
  nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  tipsCard: {
    backgroundColor: '#e3f2fd', borderRadius: 12, padding: spacing.md,
    margin: spacing.lg, marginTop: 0,
  },
  tipsTitle: { fontSize: 16, fontWeight: '600', color: '#1565c0', marginBottom: spacing.sm },
  tipText: { fontSize: 13, color: '#1565c0', lineHeight: 20, marginBottom: 2 },
});
