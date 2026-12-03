import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { getInbox, type Message } from "../services/messages";
import { colors, spacing } from "../constants/styles";

export default function InboxScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { getInbox().then(setMessages).finally(() => setLoading(false)); }, []);
  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>YOUR COMMUNITY</Text>
      <Text style={styles.header}>Messages</Text>
      <FlatList data={messages} keyExtractor={(message) => message.id} contentContainerStyle={styles.list} ListEmptyComponent={<Text style={styles.empty}>No messages yet. Messages about your listings will show up here.</Text>} renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.postTitle}>{item.postTitle}</Text>
          <Text style={styles.body}>{item.body}</Text>
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
        </View>
      )} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.md, width: "100%", maxWidth: 720, alignSelf: "center", backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  eyebrow: { color: colors.primary, fontSize: 11, letterSpacing: 1.6, fontWeight: "800", marginTop: spacing.sm },
  header: { fontSize: 28, fontWeight: "800", color: colors.text, marginBottom: spacing.md, marginTop: 6 },
  list: { flexGrow: 1, gap: spacing.sm },
  card: { padding: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 18, gap: 8 },
  postTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  body: { fontSize: 14, lineHeight: 21, color: colors.text },
  date: { fontSize: 12, color: colors.muted },
  empty: { color: colors.muted, textAlign: "center", marginTop: 48, lineHeight: 22, paddingHorizontal: spacing.lg },
});
