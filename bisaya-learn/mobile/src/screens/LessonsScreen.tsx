import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { colors, spacing, typography } from '../navigation/theme';
import { Lesson } from '../types';

type Props = { navigation: NativeStackNavigationProp<any> };

const DIFFICULTIES = ['beginner', 'conversational', 'near_fluent'];
const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Beginner',
  conversational: 'Conversational',
  near_fluent: 'Near Fluent',
};

export default function LessonsScreen({ navigation }: Props) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);

  async function loadLessons() {
    try {
      const data = await api.getLessons(undefined, selectedDifficulty || undefined);
      setLessons(data);
    } catch {} finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLessons();
    const unsubscribe = navigation.addListener('focus', loadLessons);
    return unsubscribe;
  }, [navigation, selectedDifficulty]);

  const grouped = DIFFICULTIES.reduce((acc, diff) => {
    const filtered = lessons.filter(l => l.difficulty === diff);
    if (filtered.length > 0) acc[diff] = filtered;
    return acc;
  }, {} as Record<string, Lesson[]>);

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {DIFFICULTIES.map(diff => (
          <TouchableOpacity
            key={diff}
            style={[styles.filterChip, selectedDifficulty === diff && styles.filterChipActive]}
            onPress={() => setSelectedDifficulty(selectedDifficulty === diff ? null : diff)}
          >
            <Text style={[styles.filterChipText, selectedDifficulty === diff && styles.filterChipTextActive]}>
              {DIFFICULTY_LABELS[diff]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={Object.entries(grouped)}
          keyExtractor={([diff]) => diff}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={loadLessons} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No lessons found</Text>
            </View>
          }
          renderItem={({ item: [difficulty, items] }) => (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{DIFFICULTY_LABELS[difficulty]}</Text>
              {items.map(lesson => (
                <TouchableOpacity
                  key={lesson.id}
                  style={styles.lessonCard}
                  onPress={() => navigation.navigate('LessonDetail', { lessonId: lesson.id })}
                >
                  <View style={styles.lessonIcon}>
                    <Text style={styles.lessonIconText}>
                      {lesson.category === 'greetings' ? '👋' :
                       lesson.category === 'numbers' ? '🔢' :
                       lesson.category === 'food_drink' ? '🍽️' :
                       lesson.category === 'family' ? '👨‍👩‍👧‍👦' :
                       lesson.category === 'common_phrases' ? '💬' :
                       lesson.category === 'emotions' ? '😊' :
                       lesson.category === 'idioms' ? '🎭' : '📖'}
                    </Text>
                  </View>
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    <Text style={styles.lessonDesc} numberOfLines={1}>{lesson.description}</Text>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>{lesson.category}</Text>
                    </View>
                  </View>
                  <Text style={styles.arrow}>→</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filterRow: { flexDirection: 'row', padding: spacing.md, gap: spacing.sm },
  filterChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterChipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },
  filterChipTextActive: { color: '#fff' },
  section: { marginBottom: spacing.md },
  sectionTitle: {
    ...typography.h3, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    textTransform: 'capitalize',
  },
  lessonCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, marginHorizontal: spacing.lg, marginBottom: spacing.sm,
    borderRadius: 12, padding: spacing.md,
    boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1,
  },
  lessonIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary + '10', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  lessonIconText: { fontSize: 22 },
  lessonInfo: { flex: 1 },
  lessonTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  lessonDesc: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  categoryBadge: { alignSelf: 'flex-start', backgroundColor: colors.background, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
  categoryText: { fontSize: 11, color: colors.textSecondary },
  arrow: { fontSize: 18, color: colors.textSecondary },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, color: colors.textSecondary },
});
