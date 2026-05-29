import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../store/AuthContext';
import { api } from '../services/api';
import { colors, spacing, typography } from '../navigation/theme';

type Props = { navigation: NativeStackNavigationProp<any> };

export default function HomeScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [streak, setStreak] = useState<any>(null);
  const [recommended, setRecommended] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [s, st, r] = await Promise.all([
        api.getProgressSummary(),
        api.getStreak(),
        api.getRecommendedLesson(),
      ]);
      setSummary(s);
      setStreak(st);
      setRecommended(r);
    } catch {} finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  const quickActions = [
    { label: 'Practice Speaking', screen: 'Pronunciation', icon: '🎤', color: '#9334e6' },
    { label: 'Review Cards', screen: 'Review', icon: '🔄', color: '#34a853' },
    { label: 'New Chat', screen: 'ChatRoom', icon: '💬', color: '#1a73e8' },
    { label: 'Translate', screen: null, icon: '🌐', color: '#ea4335' },
  ];

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Maayong buntag! 👋</Text>
          <Text style={styles.username}>{user?.username}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{summary?.total_xp || 0}</Text>
          <Text style={styles.statLabel}>XP</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{streak?.current_streak || 0}🔥</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{summary?.average_score || 0}%</Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        {quickActions.map((action, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.actionCard, { borderLeftColor: action.color }]}
            onPress={() => {
              if (action.screen === 'ChatRoom') {
                navigation.navigate('ChatRoom', { conversationId: null });
              } else if (action.screen) {
                navigation.navigate(action.screen);
              } else {
                navigation.navigate('Translate');
              }
            }}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {recommended?.next_lesson && (
        <>
          <Text style={styles.sectionTitle}>Continue Learning</Text>
          <TouchableOpacity
            style={styles.lessonCard}
            onPress={() => navigation.navigate('LessonDetail', { lessonId: recommended.next_lesson.id })}
          >
            <Text style={styles.lessonTitle}>{recommended.next_lesson.title}</Text>
            <Text style={styles.lessonDesc}>{recommended.next_lesson.description}</Text>
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>{recommended.next_lesson.difficulty}</Text>
            </View>
          </TouchableOpacity>
        </>
      )}

      {user && !user.onboarding_completed && (
        <View style={styles.onboardingBanner}>
          <Text style={styles.onboardingText}>Complete the proficiency test to get started!</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: spacing.lg, paddingTop: spacing.xl,
  },
  greeting: { fontSize: 24, fontWeight: '700', color: colors.text },
  username: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  logoutBtn: { padding: spacing.sm },
  logoutText: { color: colors.primary, fontWeight: '600' },
  statsRow: { flexDirection: 'row', paddingHorizontal: spacing.md, gap: spacing.sm },
  statCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    alignItems: 'center', boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1,
  },
  statNumber: { fontSize: 22, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  sectionTitle: { ...typography.h3, padding: spacing.lg, paddingBottom: spacing.sm },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.md, gap: spacing.sm },
  actionCard: {
    width: '48%', backgroundColor: colors.surface, borderRadius: 12,
    padding: spacing.md, borderLeftWidth: 3, marginBottom: spacing.sm,
    boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1,
  },
  actionIcon: { fontSize: 28, marginBottom: spacing.xs },
  actionLabel: { fontSize: 13, fontWeight: '600', color: colors.text },
  lessonCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    marginHorizontal: spacing.lg, boxShadow: '0px 2px 8px rgba(0,0,0,0.05)', elevation: 2,
  },
  lessonTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  lessonDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  difficultyBadge: {
    alignSelf: 'flex-start', backgroundColor: colors.primary + '20',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, marginTop: spacing.sm,
  },
  difficultyText: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  onboardingBanner: {
    backgroundColor: colors.warning + '30', margin: spacing.lg, padding: spacing.md,
    borderRadius: 12, borderWidth: 1, borderColor: colors.warning,
  },
  onboardingText: { color: colors.text, fontWeight: '500', textAlign: 'center' },
});
