import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { sendMessage } from '../services/messages';
import { colors, spacing } from '../constants/styles';

export default function ContactOwnerForm({ postId }: { postId: string }) {
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSend = async () => {
    if (!body.trim() || status === 'sending') return;
    setStatus('sending');
    try {
      await sendMessage(postId, body.trim());
      setBody('');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Contact the owner</Text>
      <TextInput
        style={styles.input}
        value={body}
        onChangeText={setBody}
        placeholder="Write your message and how to reach you..."
        multiline
        maxLength={500}
      />
      <Pressable
        style={[styles.button, (!body.trim() || status === 'sending') && styles.disabled]}
        onPress={handleSend}
      >
        <Text style={styles.buttonText}>{status === 'sending' ? 'Sending...' : 'Send'}</Text>
      </Pressable>
      {status === 'sent' && <Text style={styles.success}>Message sent.</Text>}
      {status === 'error' && <Text style={styles.error}>Something went wrong. Try again.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.surface, gap: spacing.sm },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.md, minHeight: 100, textAlignVertical: 'top', color: colors.text, backgroundColor: colors.background },
  button: { backgroundColor: colors.primary, padding: spacing.md, borderRadius: 14, alignItems: 'center' },
  disabled: { opacity: 0.5 },
  buttonText: { color: colors.surface, fontWeight: '700' },
  success: { color: colors.success },
  error: { color: colors.danger },
});
