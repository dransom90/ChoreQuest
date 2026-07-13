import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Task } from '../types';
import { colors, spacing, radius, type } from '../theme';
import { formatRelative, recurrenceLabel } from '../lib/dates';

type Props = {
  task: Task;
  stepCount: number;
  onPress: () => void;
  onDelete: () => void;
};

export default function TaskCard({ task, stepCount, onPress, onDelete }: Props) {
  const isRecurring = task.recurrence !== 'none';
  const isDone = !isRecurring && !!task.completed_at;

  function metaText() {
    if (isRecurring) {
      return task.last_completed_at
        ? `Last done ${formatRelative(task.last_completed_at)}`
        : 'Not started yet';
    }
    if (isDone) return 'Completed 🎉';
    return `Step ${Math.min(task.current_step_index + 1, stepCount)} of ${stepCount}`;
  }

  return (
    <Pressable style={[styles.card, isDone && styles.cardDone]} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, isDone && styles.titleDone]}>{task.title}</Text>
          {isRecurring && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{recurrenceLabel(task.recurrence)}</Text>
            </View>
          )}
        </View>
        <Text style={styles.meta}>{metaText()}</Text>
      </View>
      <Pressable hitSlop={12} onPress={onDelete}>
        <Text style={styles.delete}>✕</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDone: {
    opacity: 0.6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: type.body,
    fontWeight: '600',
    color: colors.text,
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  badge: {
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  meta: {
    fontSize: type.small,
    color: colors.textMuted,
    marginTop: 4,
  },
  delete: {
    fontSize: 18,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
});

