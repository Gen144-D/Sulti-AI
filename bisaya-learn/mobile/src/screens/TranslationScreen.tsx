import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { api } from '../services/api';
import { colors, spacing } from '../navigation/theme';

const LANGUAGES = [
  { code: 'ceb', label: 'Bisaya' },
  { code: 'en', label: 'English' },
  { code: 'fil', label: 'Filipino' },
];

export default function TranslationScreen() {
  const [text, setText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('en');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showSourcePicker, setShowSourcePicker] = useState(false);
  const [showTargetPicker, setShowTargetPicker] = useState(false);

  async function handleTranslate() {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const data = await api.translate(text, targetLang, sourceLang);
      setResult(data);
    } catch {
      setResult({
        translated_text: 'Translation is unavailable right now. Please try again.',
        cultural_notes: null,
        alternative_translations: [],
      });
    } finally {
      setLoading(false);
    }
  }

  function swapLanguages() {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp === 'auto' ? 'en' : temp);
    setResult(null);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.langRow}>
          <TouchableOpacity
            style={styles.langPicker}
            onPress={() => setShowSourcePicker(!showSourcePicker)}
          >
            <Text style={styles.langText}>
              {sourceLang === 'auto' ? 'Detect' : LANGUAGES.find(l => l.code === sourceLang)?.label || sourceLang}
            </Text>
            <Text style={styles.langArrow}>▼</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.swapBtn} onPress={swapLanguages}>
            <Text style={styles.swapIcon}>⇄</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.langPicker}
            onPress={() => setShowTargetPicker(!showTargetPicker)}
          >
            <Text style={styles.langText}>
              {LANGUAGES.find(l => l.code === targetLang)?.label || targetLang}
            </Text>
            <Text style={styles.langArrow}>▼</Text>
          </TouchableOpacity>
        </View>

        {showSourcePicker && (
          <View style={styles.pickerRow}>
            <TouchableOpacity style={styles.pickerOption} onPress={() => { setSourceLang('auto'); setShowSourcePicker(false); }}>
              <Text style={styles.pickerText}>Auto Detect</Text>
            </TouchableOpacity>
            {LANGUAGES.map(l => (
              <TouchableOpacity key={l.code} style={[styles.pickerOption, sourceLang === l.code && styles.pickerOptionActive]} onPress={() => { setSourceLang(l.code); setShowSourcePicker(false); }}>
                <Text style={[styles.pickerText, sourceLang === l.code && styles.pickerTextActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {showTargetPicker && (
          <View style={styles.pickerRow}>
            {LANGUAGES.filter(l => l.code !== sourceLang).map(l => (
              <TouchableOpacity key={l.code} style={[styles.pickerOption, targetLang === l.code && styles.pickerOptionActive]} onPress={() => { setTargetLang(l.code); setShowTargetPicker(false); }}>
                <Text style={[styles.pickerText, targetLang === l.code && styles.pickerTextActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Type or paste text to translate..."
          placeholderTextColor={colors.textSecondary}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
        />

        <TouchableOpacity
          style={[styles.translateBtn, !text.trim() && styles.translateBtnDisabled]}
          onPress={handleTranslate}
          disabled={!text.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.translateBtnText}>Translate</Text>
          )}
        </TouchableOpacity>

        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Translation</Text>
            <Text style={styles.resultText}>{result.translated_text}</Text>

            {result.cultural_notes && (
              <View style={styles.culturalBox}>
                <Text style={styles.culturalTitle}>🌺 Cultural Note</Text>
                <Text style={styles.culturalText}>{result.cultural_notes}</Text>
              </View>
            )}

            {result.alternative_translations?.length > 0 && (
              <View style={styles.alternativesBox}>
                <Text style={styles.alternativesTitle}>Also possible:</Text>
                {result.alternative_translations.map((alt: string, i: number) => (
                  <Text key={i} style={styles.alternativeText}>• {alt}</Text>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  langRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.sm },
  langPicker: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderRadius: 12, padding: spacing.sm, borderWidth: 1, borderColor: colors.border },
  langText: { fontSize: 14, fontWeight: '600', color: colors.text },
  langArrow: { fontSize: 10, marginLeft: 4, color: colors.textSecondary },
  swapBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary + '15', justifyContent: 'center', alignItems: 'center' },
  swapIcon: { fontSize: 18, color: colors.primary },
  pickerRow: { flexDirection: 'row', paddingHorizontal: spacing.md, gap: spacing.xs, marginBottom: spacing.sm },
  pickerOption: { backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderWidth: 1, borderColor: colors.border },
  pickerOptionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pickerText: { fontSize: 13, color: colors.text },
  pickerTextActive: { color: '#fff' },
  input: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md, margin: spacing.md, fontSize: 16, minHeight: 100, borderWidth: 1, borderColor: colors.border, color: colors.text },
  translateBtn: { backgroundColor: colors.primary, marginHorizontal: spacing.md, padding: spacing.md, borderRadius: 12, alignItems: 'center' },
  translateBtnDisabled: { opacity: 0.5 },
  translateBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  resultCard: { backgroundColor: colors.surface, borderRadius: 12, padding: spacing.lg, margin: spacing.md, boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1 },
  resultLabel: { fontSize: 13, color: colors.textSecondary, marginBottom: spacing.xs },
  resultText: { fontSize: 20, fontWeight: '600', color: colors.text, lineHeight: 28 },
  culturalBox: { backgroundColor: '#e8f5e9', borderRadius: 8, padding: spacing.md, marginTop: spacing.md },
  culturalTitle: { fontSize: 14, fontWeight: '600', color: '#2e7d32', marginBottom: 4 },
  culturalText: { fontSize: 14, color: '#2e7d32' },
  alternativesBox: { marginTop: spacing.md },
  alternativesTitle: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  alternativeText: { fontSize: 14, color: colors.text, marginTop: 4 },
});
