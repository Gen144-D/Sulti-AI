import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { colors, spacing, typography } from '../navigation/theme';
import { Lesson } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: { params: { lessonId: string } };
};

export default function LessonDetailScreen({ navigation, route }: Props) {
  const { lessonId } = route.params;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLesson();
  }, [lessonId]);

  async function loadLesson() {
    try {
      const [l, p] = await Promise.all([
        api.getLesson(lessonId),
        api.getLessonProgress ? api.getLessonProgress(lessonId) : null,
      ]);
      setLesson(l);
      setProgress(p);
    } catch {} finally {
      setLoading(false);
    }
  }

  async function handleStart() {
    try {
      await api.startLesson(lessonId);
      navigation.navigate('Quiz', { lessonId });
    } catch {}
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!lesson) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Lesson not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.categoryBadge}>{lesson.category}</Text>
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.description}>{lesson.description}</Text>
        <View style={styles.metaRow}>
          <View style={styles.difficultyBadge}>
            <Text style={styles.difficultyText}>{lesson.difficulty}</Text>
          </View>
          {progress?.status === 'completed' && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>✓ Completed ({Math.round((progress.score || 0) * 100)}%)</Text>
            </View>
          )}
        </View>
      </View>

      {lesson.content?.sections?.map((section: any, idx: number) => (
        <View key={idx} style={styles.section}>
          <Text style={styles.sectionType}>
            {section.type === 'vocabulary' ? '📖 Vocabulary' :
             section.type === 'dialogue' ? '💬 Dialogue' :
             section.type === 'grammar' ? '📝 Grammar' :
             section.type === 'explanation' ? '📖 Explanation' : 'Content'}
          </Text>

          {section.type === 'vocabulary' && section.items?.map((item: any, i: number) => (
            <View key={i} style={styles.vocabItem}>
              <Text style={styles.cebText}>{item.ceb}</Text>
              <Text style={styles.enText}>{item.en}</Text>
            </View>
          ))}

          {section.type === 'dialogue' && (
            <View style={styles.dialogueBox}>
              <Text style={styles.dialogueText}>{section.text}</Text>
            </View>
          )}

          {(section.type === 'grammar' || section.type === 'explanation') && (
            <View style={styles.grammarBox}>
              <Text style={styles.grammarText}>{section.text}</Text>
            </View>
          )}
        </View>
      ))}

      {lesson.cultural_notes?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionType}>🌺 Cultural Notes</Text>
          {lesson.cultural_notes.map((note: any, i: number) => (
            <View key={i} style={styles.culturalBox}>
              <Text style={styles.culturalText}>{note.text}</Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
        <Text style={styles.startBtnText}>
          {progress?.status === 'completed' ? 'Retake Quiz' : 'Start Quiz'}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  header: { padding: spacing.lg, backgroundColor: colors.surface },
  categoryBadge: { alignSelf: 'flex-start', backgroundColor: colors.primary + '20', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4, fontSize: 12, color: colors.primary, fontWeight: '600', overflow: 'hidden' },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
  description: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  metaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  difficultyBadge: { backgroundColor: colors.warning + '30', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  difficultyText: { fontSize: 12, fontWeight: '600', color: '#856404' },
  completedBadge: { backgroundColor: colors.success + '20', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  completedText: { fontSize: 12, fontWeight: '600', color: colors.success },
  section: { margin: spacing.lg, marginBottom: 0, backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1 },
  sectionType: { fontSize: 16, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  vocabItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  cebText: { fontSize: 16, fontWeight: '600', color: colors.text },
  enText: { fontSize: 14, color: colors.textSecondary },
  dialogueBox: { backgroundColor: colors.background, borderRadius: 8, padding: spacing.md },
  dialogueText: { fontSize: 14, lineHeight: 22, color: colors.text },
  grammarBox: { backgroundColor: '#e3f2fd', borderRadius: 8, padding: spacing.md },
  grammarText: { fontSize: 14, lineHeight: 20, color: '#1565c0' },
  culturalBox: { backgroundColor: '#e8f5e9', borderRadius: 8, padding: spacing.md, marginBottom: spacing.sm },
  culturalText: { fontSize: 14, color: '#2e7d32' },
  startBtn: { backgroundColor: colors.primary, margin: spacing.lg, padding: spacing.md, borderRadius: 12, alignItems: 'center' },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
