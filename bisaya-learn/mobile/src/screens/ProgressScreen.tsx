import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { colors, spacing, typography } from '../navigation/theme';
import { ProgressSummary, Achievement, FluencyMap } from '../types';

type Props = { navigation: NativeStackNavigationProp<any> };

export default function ProgressScreen({ navigation }: Props) {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [fluencyMap, setFluencyMap] = useState<FluencyMap | null>(null);
  const [streak, setStreak] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [s, a, f, st] = await Promise.all([
        api.getProgressSummary(),
        api.getAchievements(),
        api.getFluencyMap(),
        api.getStreak(),
      ]);
      setSummary(s);
      setAchievements(a);
      setFluencyMap(f);
      setStreak(st);
    } catch {} finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  if (loading) {
    return <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 60 }} />;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
    >
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.total_xp || 0}</Text>
          <Text style={styles.statLabel}>Total XP</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.current_streak || 0}🔥</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.lessons_completed || 0}</Text>
          <Text style={styles.statLabel}>Lessons Done</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary?.average_score || 0}%</Text>
          <Text style={styles.statLabel}>Avg Score</Text>
        </View>
      </View>

      {streak && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This Week</Text>
          <View style={styles.weekRow}>
            {streak.this_week?.map((active: boolean, i: number) => {
              const days = ['S', 'M', 'T', 'W', 'Th', 'F', 'Sa'];
              return (
                <View key={i} style={styles.dayCol}>
                  <View style={[styles.dayDot, active && styles.dayDotActive]}>
                    {active && <Text style={styles.dayDotText}>✓</Text>}
                  </View>
                  <Text style={styles.dayLabel}>{days[i]}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {fluencyMap && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fluency Map</Text>
          {Object.entries(fluencyMap.categories || {}).map(([cat, data]) => {
            const pct = data.total > 0 ? data.mastered / data.total : 0;
            return (
              <View key={cat} style={styles.fluencyItem}>
                <View style={styles.fluencyHeader}>
                  <Text style={styles.fluencyCat}>{cat}</Text>
                  <Text style={styles.fluencyPct}>{Math.round(pct * 100)}%</Text>
                </View>
                <View style={styles.fluencyBar}>
                  <View style={[styles.fluencyFill, { width: `${pct * 100}%` }]} />
                </View>
                <Text style={styles.fluencyDetail}>
                  {data.mastered} mastered · {data.in_progress} in progress · {data.not_started} not started
                </Text>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Achievements ({achievements.length})</Text>
        {achievements.length === 0 ? (
          <Text style={styles.emptyText}>Complete lessons to earn achievements!</Text>
        ) : (
          <View style={styles.achievementGrid}>
            {achievements.map(ach => (
              <View key={ach.id} style={styles.achievementCard}>
                <Text style={styles.achievementIcon}>{ach.icon || '🏆'}</Text>
                <Text style={styles.achievementTitle}>{ach.title}</Text>
                <Text style={styles.achievementDesc}>{ach.description}</Text>
                <Text style={styles.achievementXP}>+{ach.xp_reward} XP</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: spacing.md, gap: spacing.sm },
  statCard: {
    width: '47%', backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    alignItems: 'center', boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1,
  },
  statValue: { fontSize: 28, fontWeight: '700', color: colors.text },
  statLabel: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  section: { marginTop: spacing.md, paddingHorizontal: spacing.lg },
  sectionTitle: { ...typography.h3, marginBottom: spacing.sm },
  weekRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md },
  dayCol: { alignItems: 'center' },
  dayDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: colors.border },
  dayDotActive: { backgroundColor: colors.success, borderColor: colors.success },
  dayDotText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  dayLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 4 },
  fluencyItem: { marginBottom: spacing.md },
  fluencyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  fluencyCat: { fontSize: 14, fontWeight: '600', color: colors.text, textTransform: 'capitalize' },
  fluencyPct: { fontSize: 14, fontWeight: '600', color: colors.primary },
  fluencyBar: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  fluencyFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 4 },
  fluencyDetail: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  achievementGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  achievementCard: {
    width: '47%', backgroundColor: colors.surface, borderRadius: 12,
    padding: spacing.md, alignItems: 'center', boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1,
  },
  achievementIcon: { fontSize: 32, marginBottom: spacing.xs },
  achievementTitle: { fontSize: 14, fontWeight: '600', color: colors.text, textAlign: 'center' },
  achievementDesc: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', marginTop: 2 },
  achievementXP: { fontSize: 12, fontWeight: '700', color: colors.primary, marginTop: 4 },
  emptyText: { color: colors.textSecondary, fontStyle: 'italic' },
});
