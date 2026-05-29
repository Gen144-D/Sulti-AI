import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { colors, spacing } from '../navigation/theme';
import { Message } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: { params?: { conversationId?: string } };
};

export default function ChatScreen({ route }: Props) {
  const conversationId = route.params?.conversationId ?? null;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentConvId, setCurrentConvId] = useState<string | null>(conversationId);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (conversationId) {
      loadConversation();
    }
  }, [conversationId]);

  async function loadConversation() {
    if (!conversationId) return;
    try {
      const conv = await api.getConversation(conversationId);
      setMessages(conv.messages || []);
    } catch {}
  }

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput('');

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await api.chat(text, currentConvId || undefined);
      setCurrentConvId(response.conversation_id);

      const assistantMsg: Message = {
        id: Date.now().toString() + '_ai',
        role: 'assistant',
        content: response.reply,
        correction: response.correction,
        grammar_note: response.grammar_note,
        cultural_note: response.cultural_note,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      const errorMsg: Message = {
        id: Date.now().toString() + '_err',
        role: 'assistant',
        content: 'Sorry, I had trouble responding. Please try again.',
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  }

  function renderMessage({ item }: { item: Message }) {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.msgRow, isUser ? styles.userRow : styles.aiRow]}>
        <View style={[styles.msgBubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.msgText, isUser ? styles.userMsgText : styles.aiMsgText]}>
            {item.content}
          </Text>

          {item.correction && (
            <View style={styles.correctionBox}>
              <Text style={styles.correctionLabel}>✏️ Correction:</Text>
              <Text style={styles.correctionText}>{item.correction.correction}</Text>
              <Text style={styles.correctionExplanation}>{item.correction.explanation}</Text>
            </View>
          )}

          {item.cultural_note && (
            <View style={styles.culturalBox}>
              <Text style={styles.culturalLabel}>🌺 {item.cultural_note}</Text>
            </View>
          )}

          {item.grammar_note && (
            <View style={styles.grammarBox}>
              <Text style={styles.grammarLabel}>📖 {item.grammar_note}</Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.msgList}
        contentContainerStyle={styles.msgListContent}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Text style={styles.emptyTitle}>Start a conversation!</Text>
            <Text style={styles.emptySubtext}>
              Try saying "Kumusta ka?" or ask about Bisaya grammar
            </Text>
          </View>
        }
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type in Bisaya or English..."
          placeholderTextColor={colors.textSecondary}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!input.trim() || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.sendBtnText}>Send</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  msgList: { flex: 1 },
  msgListContent: { padding: spacing.md, paddingBottom: spacing.lg },
  msgRow: { marginBottom: spacing.md, flexDirection: 'row' },
  userRow: { justifyContent: 'flex-end' },
  aiRow: { justifyContent: 'flex-start' },
  msgBubble: { maxWidth: '85%', borderRadius: 16, padding: spacing.md },
  userBubble: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  aiBubble: { backgroundColor: colors.surface, borderBottomLeftRadius: 4, boxShadow: '0px 2px 5px rgba(0,0,0,0.03)', elevation: 1 },
  msgText: { fontSize: 16, lineHeight: 22 },
  userMsgText: { color: '#fff' },
  aiMsgText: { color: colors.text },
  correctionBox: { backgroundColor: '#fff3cd', borderRadius: 8, padding: spacing.sm, marginTop: spacing.sm },
  correctionLabel: { fontSize: 12, fontWeight: '600', color: '#856404' },
  correctionText: { fontSize: 14, fontWeight: '600', color: '#856404', marginTop: 2 },
  correctionExplanation: { fontSize: 12, color: '#856404', marginTop: 2 },
  culturalBox: { backgroundColor: '#e8f5e9', borderRadius: 8, padding: spacing.sm, marginTop: spacing.sm },
  culturalLabel: { fontSize: 13, color: '#2e7d32' },
  grammarBox: { backgroundColor: '#e3f2fd', borderRadius: 8, padding: spacing.sm, marginTop: spacing.sm },
  grammarLabel: { fontSize: 13, color: '#1565c0' },
  emptyChat: { alignItems: 'center', marginTop: 80, paddingHorizontal: spacing.xl },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: colors.text },
  emptySubtext: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: spacing.sm, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  input: { flex: 1, backgroundColor: colors.background, borderRadius: 20, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, fontSize: 16, maxHeight: 100, marginRight: spacing.sm },
  sendBtn: { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2, justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.5 },
  sendBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
