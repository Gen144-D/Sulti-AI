import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { api } from '../services/api';
import { colors, spacing } from '../navigation/theme';
import { ConversationListItem } from '../types';

type Props = { navigation: NativeStackNavigationProp<any> };

export default function ChatListScreen({ navigation }: Props) {
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConversations = useCallback(async () => {
    try {
      const data = await api.getConversations();
      setConversations(data);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
    const unsubscribe = navigation.addListener('focus', loadConversations);
    return unsubscribe;
  }, [navigation, loadConversations]);

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString();
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.newChatBtn}
        onPress={() => navigation.navigate('ChatRoom', { conversationId: null })}
      >
        <Text style={styles.newChatText}>+ New Conversation</Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={loadConversations} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No conversations yet</Text>
              <Text style={styles.emptySubtext}>Start chatting in Bisaya!</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.convItem}
              onPress={() => navigation.navigate('ChatRoom', { conversationId: item.id })}
            >
              <View style={styles.convIcon}>
                <Text style={styles.convIconText}>💬</Text>
              </View>
              <View style={styles.convInfo}>
                <Text style={styles.convTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.convMeta}>
                  {item.message_count} messages
                </Text>
              </View>
              {item.last_message_at && (
                <Text style={styles.convDate}>{formatDate(item.last_message_at)}</Text>
              )}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  newChatBtn: {
    backgroundColor: colors.primary, margin: spacing.md, padding: spacing.md,
    borderRadius: 12, alignItems: 'center',
  },
  newChatText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  convItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    padding: spacing.md, marginHorizontal: spacing.md, marginBottom: spacing.sm,
    borderRadius: 12, boxShadow: '0px 2px 3px rgba(0,0,0,0.02)', elevation: 1,
  },
  convIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary + '15', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  convIconText: { fontSize: 18 },
  convInfo: { flex: 1 },
  convTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  convMeta: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  convDate: { fontSize: 12, color: colors.textSecondary },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 18, color: colors.textSecondary },
  emptySubtext: { fontSize: 14, color: colors.textSecondary, marginTop: 4 },
});
