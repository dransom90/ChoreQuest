import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createTaskWithSteps } from '../lib/api';
import { DraftStep } from '../types';
import StepRow from '../components/StepRow';
import { colors, spacing, radius, type } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'StepReview'>;

export default function StepReviewScreen({ route, navigation }: Props) {
  const { title, contextNote, steps: initialSteps, recurrence } = route.params;
  const [steps, setSteps] = useState<DraftStep[]>(initialSteps);
  const [saving, setSaving] = useState(false);

  function updateStep(i: number, content: string) {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? { ...s, content } : s)));
  }

  function removeStep(i: number) {
    setSteps((prev) => prev.filter((_, idx) => idx !== i));
  }

  function move(i: number, dir: -1 | 1) {
    setSteps((prev) => {
      const next = [...prev];
      const j = i + dir;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function addStep() {
    setSteps((prev) => [...prev, { content: '', estimated_minutes: null }]);
  }

  async function handleSave() {
    const cleaned = steps.map((s) => ({ ...s, content: s.content.trim() })).filter((s) => s.content);
    if (cleaned.length === 0) {
      Alert.alert('Add at least one step', 'You need at least one step to start.');
      return;
    }
    setSaving(true);
    try {
      const task = await createTaskWithSteps(title, contextNote, cleaned, recurrence);
      navigation.replace('Focus', { taskId: task.id });
    } catch (e: any) {
      Alert.alert('Could not save task', e.message ?? 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>{title}</Text>
      <Text style={styles.subheading}>
        Review the steps below — edit, reorder, or remove any of them.
        {recurrence !== 'none' ? ` Repeats ${recurrence}.` : ''}
      </Text>

      <FlatList
        data={steps}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item, index }) => (
          <StepRow
            index={index}
            content={item.content}
            onChange={(text) => updateStep(index, text)}
            onRemove={() => removeStep(index)}
            onMoveUp={index > 0 ? () => move(index, -1) : undefined}
            onMoveDown={index < steps.length - 1 ? () => move(index, 1) : undefined}
          />
        )}
        ListFooterComponent={
          <Pressable style={styles.addButton} onPress={addStep}>
            <Text style={styles.addButtonText}>+ Add a step</Text>
          </Pressable>
        }
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      />

      <Pressable style={styles.saveButton} onPress={handleSave} disabled={saving}>
        {saving ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={styles.saveButtonText}>Save & start</Text>
        )}
      </Pressable>
    </View>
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
  },
  subheading: {
    fontSize: type.small,
    color: colors.textMuted,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  addButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  addButtonText: {
    color: colors.primary,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  saveButtonText: {
    color: colors.onPrimary,
    fontSize: type.body,
    fontWeight: '700',
  },
});
