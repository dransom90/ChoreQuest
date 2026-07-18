import React, { useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  getTaskWithSteps,
  markStepDone,
  setCurrentStepIndex,
  completeTask,
  pickRandomEligibleTask,
} from '../lib/api';
import { TaskWithSteps } from '../types';
import ProgressDots from '../components/ProgressDots';
import { colors, spacing, radius, type } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Focus'>;

export default function FocusScreen({ route, navigation }: Props) {
  const { taskId, pickedRandomly } = route.params;
  const [task, setTask] = useState<TaskWithSteps | null>(null);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [justFinishedRecurring, setJustFinishedRecurring] = useState(false);
  const [rerolling, setRerolling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const t = await getTaskWithSteps(taskId);
    setTask(t);
    setIndex(Math.min(t.current_step_index, Math.max(t.steps.length - 1, 0)));
    setLoading(false);
  }, [taskId]);

  useFocusEffect(
    useCallback(() => {
      setJustFinishedRecurring(false);
      load();
    }, [load])
  );

  if (loading || !task) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (task.recurrence === 'none' && task.completed_at) {
    return (
      <View style={styles.centered}>
        <Text style={styles.celebrateEmoji}>🎉</Text>
        <Text style={styles.celebrateTitle}>"{task.title}" is done!</Text>
        <Pressable style={[styles.primaryButton, styles.celebrateButton]} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.primaryButtonText}>Back to chores</Text>
        </Pressable>
      </View>
    );
  }

  if (justFinishedRecurring) {
    return (
      <View style={styles.centered}>
        <Text style={styles.celebrateEmoji}>🎉</Text>
        <Text style={styles.celebrateTitle}>"{task.title}" is done!</Text>
        <Text style={styles.celebrateSubtitle}>
          This repeats {task.recurrence} — it'll be ready for you next time.
        </Text>
        <Pressable style={[styles.primaryButton, styles.celebrateButton]} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.primaryButtonText}>Back to chores</Text>
        </Pressable>
      </View>
    );
  }

  const steps = task.steps;
  const step = steps[index];
  const isLast = index === steps.length - 1;

  async function handleDone() {
    await markStepDone(step.id, true);
    if (isLast) {
      await completeTask(task);
      if (task.recurrence === 'none') {
        await load();
      } else {
        setJustFinishedRecurring(true);
      }
      return;
    }
    const nextIndex = index + 1;
    setIndex(nextIndex);
    await setCurrentStepIndex(task.id, nextIndex);
  }

  async function handleDifferentTask() {
    setRerolling(true);
    const next = await pickRandomEligibleTask(task.id);
    setRerolling(false);
    if (!next) {
      Alert.alert("That's the only one!", 'No other tasks are due right now.');
      return;
    }
    navigation.replace('Focus', { taskId: next.id, pickedRandomly: true });
  }

  async function handleBack() {
    if (index === 0) return;
    const prevIndex = index - 1;
    setIndex(prevIndex);
    await setCurrentStepIndex(task.id, prevIndex);
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.taskTitle}>{task.title}</Text>
      {pickedRandomly && (
        <Pressable onPress={handleDifferentTask} disabled={rerolling} style={styles.rerollLink}>
          <Text style={styles.rerollLinkText}>
            {rerolling ? 'Finding another…' : '🔀 Give me a different task'}
          </Text>
        </Pressable>
      )}

      <View style={styles.stepCard}>
        <Text style={styles.stepLabel}>
          Step {index + 1} of {steps.length}
        </Text>
        <Text style={styles.stepContent}>{step.content}</Text>
        {step.estimated_minutes ? (
          <Text style={styles.estimate}>~{step.estimated_minutes} min</Text>
        ) : null}
      </View>

      <ProgressDots total={steps.length} current={index} />

      <View style={styles.actions}>
        <Pressable
          style={[styles.secondaryButton, index === 0 && styles.disabled]}
          onPress={handleBack}
          disabled={index === 0}
        >
          <Text style={styles.secondaryButtonText}>Back</Text>
        </Pressable>
        <Pressable style={styles.primaryButton} onPress={handleDone}>
          <Text style={styles.primaryButtonText}>{isLast ? 'Finish 🎉' : 'Done, next step'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    justifyContent: 'space-between',
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  celebrateEmoji: {
    fontSize: 56,
    marginBottom: spacing.md,
  },
  celebrateTitle: {
    fontSize: type.title,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  celebrateSubtitle: {
    fontSize: type.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: -spacing.md,
    marginBottom: spacing.lg,
  },
  taskTitle: {
    fontSize: type.title,
    fontWeight: '600',
    color: colors.textMuted,
    textAlign: 'center',
  },
  rerollLink: {
    alignSelf: 'center',
    marginTop: spacing.xs,
  },
  rerollLinkText: {
    color: colors.primary,
    fontSize: type.small,
    fontWeight: '600',
  },
  stepCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    minHeight: 220,
    justifyContent: 'center',
    marginVertical: spacing.lg,
  },
  stepLabel: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: type.small,
    marginBottom: spacing.sm,
  },
  stepContent: {
    fontSize: type.hero,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 34,
  },
  estimate: {
    marginTop: spacing.md,
    color: colors.textMuted,
    fontSize: type.small,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  primaryButton: {
    flex: 2,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  celebrateButton: {
    flex: 0,
    paddingHorizontal: spacing.xl,
  },
  primaryButtonText: {
    color: colors.onPrimary,
    fontSize: type.body,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: colors.primaryMuted,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: type.body,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.4,
  },
});
