import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';
import { colors, spacing, typography } from '../navigation/theme';
import { ReviewCard } from '../types';

export default function ReviewScreen() {
  const [cards, setCards] = useState<ReviewCard[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionComplete, setSessionComplete] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadCards();
    }, [])
  );

  async function loadCards() {
    setLoading(true);
    try {
      const data = await api.getReviewCards(20);
      setCards(data);
      setCurrentIdx(0);
      setShowAnswer(false);
      setSessionComplete(false);
    } catch {} finally {
      setLoading(false);
    }
  }

  function flipCard() {
    setShowAnswer(true);
  }

  async function handleResponse(quality: number) {
    const card = cards[currentIdx];
    try {
      await api.respondCard(card.id, quality);
    } catch {}

    if (currentIdx < cards.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setShowAnswer(false);
    } else {
      setSessionComplete(true);
    }
  }

  if (loading) {
    return <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 60 }} />;
  }

  if (cards.length === 0 || sessionComplete) {
    return (
      <View style={styles.center}>
        <Text style={styles.doneEmoji}>🎉</Text>
        <Text style={styles.doneTitle}>
          {sessionComplete ? 'Session Complete!' : 'All caught up!'}
        </Text>
        <Text style={styles.doneDesc}>
          {sessionComplete
            ? 'Great reviewing session!'
            : 'No cards due for review. Check back later!'}
        </Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={loadCards}>
          <Text style={styles.refreshBtnText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const card = cards[currentIdx];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.progressText}>
          {currentIdx + 1} of {cards.length} cards
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((currentIdx + 1) / cards.length) * 100}%` }]} />
        </View>
      </View>

      <TouchableOpacity style={styles.card} onPress={flipCard} activeOpacity={0.95}>
        <Text style={styles.cardLabel}>{showAnswer ? 'Answer' : 'Question'}</Text>
        <Text style={styles.cardText}>
          {showAnswer ? card.back_text : card.front_text}
        </Text>
        {showAnswer && card.context && (
          <View style={styles.contextBox}>
            <Text style={styles.contextLabel}>Context:</Text>
            <Text style={styles.contextText}>{card.context}</Text>
          </View>
        )}
        {!showAnswer && (
          <Text style={styles.tapHint}>Tap to reveal answer</Text>
        )}
      </TouchableOpacity>

      {showAnswer && (
        <View style={styles.responseSection}>
          <Text style={styles.responseLabel}>How well did you know this?</Text>
          <View style={styles.responseRow}>
            <TouchableOpacity
              style={[styles.responseBtn, styles.responseBad]}
              onPress={() => handleResponse(1)}
            >
              <Text style={styles.responseIcon}>😰</Text>
              <Text style={styles.responseText}>Forgot</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.responseBtn, styles.responseOk]}
              onPress={() => handleResponse(3)}
            >
              <Text style={styles.responseIcon}>🤔</Text>
              <Text style={styles.responseText}>Hard</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.responseBtn, styles.responseGood]}
              onPress={() => handleResponse(4)}
            >
              <Text style={styles.responseIcon}>😊</Text>
              <Text style={styles.responseText}>Good</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.responseBtn, styles.responseGreat]}
              onPress={() => handleResponse(5)}
            >
              <Text style={styles.responseIcon}>🔥</Text>
              <Text style={styles.responseText}>Easy</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background, padding: spacing.xl },
  doneEmoji: { fontSize: 48, marginBottom: spacing.md },
  doneTitle: { fontSize: 24, fontWeight: '700', color: colors.text },
  doneDesc: { fontSize: 16, color: colors.textSecondary, marginTop: spacing.sm, textAlign: 'center' },
  refreshBtn: { backgroundColor: colors.primary, borderRadius: 12, padding: spacing.md, paddingHorizontal: spacing.xl, marginTop: spacing.lg },
  refreshBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  progressText: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.sm },
  progressBar: { height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: spacing.xl,
    margin: spacing.lg, minHeight: 200, justifyContent: 'center', alignItems: 'center',
    boxShadow: '0px 2px 15px rgba(0,0,0,0.08)', elevation: 4,
  },
  cardLabel: { fontSize: 12, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.md },
  cardText: { fontSize: 22, fontWeight: '600', color: colors.text, textAlign: 'center', lineHeight: 30 },
  tapHint: { fontSize: 13, color: colors.textSecondary, marginTop: spacing.lg, fontStyle: 'italic' },
  contextBox: { backgroundColor: colors.background, borderRadius: 8, padding: spacing.md, marginTop: spacing.lg, width: '100%' },
  contextLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginBottom: 2 },
  contextText: { fontSize: 14, color: colors.text },
  responseSection: { padding: spacing.lg, paddingTop: 0 },
  responseLabel: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.md },
  responseRow: { flexDirection: 'row', gap: spacing.sm },
  responseBtn: { flex: 1, borderRadius: 12, padding: spacing.md, alignItems: 'center' },
  responseBad: { backgroundColor: '#fce4ec' },
  responseOk: { backgroundColor: '#fff3e0' },
  responseGood: { backgroundColor: '#e8f5e9' },
  responseGreat: { backgroundColor: '#e3f2fd' },
  responseIcon: { fontSize: 20, marginBottom: 2 },
  responseText: { fontSize: 11, fontWeight: '600', color: colors.text },
});
