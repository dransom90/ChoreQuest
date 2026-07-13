import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { generateSteps } from '../lib/api';
import { Recurrence } from '../types';
import { colors, spacing, radius, type } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'NewTask'>;

const RECURRENCE_OPTIONS: { value: Recurrence; label: string }[] = [
  { value: 'none', label: 'One-time' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export default function NewTaskScreen({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [contextNote, setContextNote] = useState('');
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [busy, setBusy] = useState(false);

  async function handleGenerate() {
    if (!title.trim()) {
      Alert.alert('What needs doing?', 'Give the task a short name first.');
      return;
    }
    setBusy(true);
    try {
      const steps = await generateSteps(title.trim(), contextNote.trim());
      navigation.navigate('StepReview', {
        title: title.trim(),
        contextNote: contextNote.trim(),
        steps,
        recurrence,
      });
    } catch (e: any) {
      Alert.alert('Could not generate steps', e.message ?? 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.heading}>What do you need to do?</Text>

      <TextInput
        style={styles.input}
        placeholder="e.g. Clean the kitchen"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={setTitle}
        autoFocus
      />

      <Text style={styles.label}>Anything that changes today? (optional)</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="e.g. Low energy, only have 15 minutes, sink is full of dishes"
        placeholderTextColor={colors.textMuted}
        value={contextNote}
        onChangeText={setContextNote}
        multiline
      />

      <Text style={styles.label}>How often?</Text>
      <View style={styles.recurrenceRow}>
        {RECURRENCE_OPTIONS.map((opt) => {
          const selected = recurrence === opt.value;
          return (
            <Pressable
              key={opt.value}
              style={[styles.recurrenceChip, selected && styles.recurrenceChipSelected]}
              onPress={() => setRecurrence(opt.value)}
            >
              <Text style={[styles.recurrenceChipText, selected && styles.recurrenceChipTextSelected]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable style={styles.primaryButton} onPress={handleGenerate} disabled={busy}>
        {busy ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={styles.primaryButtonText}>Break it down</Text>
        )}
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  heading: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: type.small,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: type.body,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  recurrenceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  recurrenceChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recurrenceChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  recurrenceChipText: {
    color: colors.textMuted,
    fontSize: type.small,
    fontWeight: '600',
  },
  recurrenceChipTextSelected: {
    color: colors.onPrimary,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: colors.onPrimary,
    fontSize: type.body,
    fontWeight: '600',
  },
});
