import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { supabase } from '../lib/supabase';
import { deleteTask } from '../lib/api';
import { Task } from '../types';
import { isEligibleToday } from '../lib/dates';
import TaskCard from '../components/TaskCard';
import { colors, spacing, radius, type } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type TaskRow = Task & { steps: { count: number }[] };

export default function HomeScreen({ navigation }: Props) {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*, steps(count)')
      .order('created_at', { ascending: false });
    if (!error && data) setTasks(data as unknown as TaskRow[]);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleDelete(id: string) {
    Alert.alert('Delete task?', 'This removes it and all its steps.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTask(id);
          load();
        },
      },
    ]);
  }

  function handleGiveMeATask() {
    const eligible = tasks.filter(isEligibleToday);
    if (eligible.length === 0) return;
    const picked = eligible[Math.floor(Math.random() * eligible.length)];
    navigation.navigate('Focus', { taskId: picked.id, pickedRandomly: true });
  }

  const activeTasks = tasks.filter((t) => !t.completed_at);
  const doneTasks = tasks.filter((t) => t.completed_at);
  const eligibleCount = tasks.filter(isEligibleToday).length;
  const hasTasks = tasks.length > 0;
  const listData = showAll ? [...activeTasks, ...doneTasks] : [];

  return (
    <View style={styles.screen}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Your chores</Text>
        <Pressable onPress={() => navigation.navigate('Recurring')}>
          <Text style={styles.recurringLink}>Recurring ↻</Text>
        </Pressable>
      </View>

      <FlatList
        data={listData}
        keyExtractor={(t) => t.id}
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          !showAll && styles.listContentCentered,
        ]}
        ListHeaderComponent={
          !loading ? (
            <>
              {eligibleCount > 0 ? (
                <Pressable style={styles.pickCard} onPress={handleGiveMeATask}>
                  <Text style={styles.pickCardTitle}>Ready when you are</Text>
                  <Text style={styles.pickCardSubtitle}>
                    {eligibleCount} {eligibleCount === 1 ? 'task needs' : 'tasks need'} your
                    attention today.
                  </Text>
                  <View style={styles.pickButton}>
                    <Text style={styles.pickButtonText}>Give me a task! 🎲</Text>
                  </View>
                </Pressable>
              ) : (
                <View style={styles.allClearCard}>
                  <Text style={styles.allClearTitle}>Nothing needs your attention right now ✅</Text>
                  <Text style={styles.allClearSubtitle}>
                    You're all caught up. Add a new task whenever you're ready.
                  </Text>
                </View>
              )}
              {hasTasks && (
                <Pressable style={styles.toggle} onPress={() => setShowAll((v) => !v)}>
                  <Text style={styles.toggleText}>
                    {showAll ? 'Hide tasks ⌃' : `View all tasks (${tasks.length}) ⌄`}
                  </Text>
                </Pressable>
              )}
            </>
          ) : null
        }
        ListEmptyComponent={
          !loading && !hasTasks ? (
            <Text style={styles.empty}>
              No tasks yet. Add one below and we'll break it into small steps together.
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            stepCount={item.steps?.[0]?.count ?? 0}
            onPress={() => navigation.navigate('Focus', { taskId: item.id })}
            onDelete={() => handleDelete(item.id)}
          />
        )}
      />

      <Pressable style={styles.fab} onPress={() => navigation.navigate('NewTask')}>
        <Text style={styles.fabText}>+ New task</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  heading: {
    fontSize: type.hero,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recurringLink: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: type.small,
    marginBottom: spacing.md,
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  listContentCentered: {
    justifyContent: 'center',
  },
  empty: {
    color: colors.textMuted,
    fontSize: type.body,
    marginTop: spacing.lg,
    lineHeight: 22,
  },
  toggle: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  toggleText: {
    color: colors.primary,
    fontSize: type.small,
    fontWeight: '600',
  },
  pickCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  pickCardTitle: {
    color: colors.onPrimary,
    fontSize: type.title,
    fontWeight: '700',
  },
  pickCardSubtitle: {
    color: colors.onPrimary,
    opacity: 0.85,
    fontSize: type.small,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  pickButton: {
    backgroundColor: colors.onPrimary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  pickButtonText: {
    color: colors.primary,
    fontSize: type.body,
    fontWeight: '700',
  },
  allClearCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  allClearTitle: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '700',
  },
  allClearSubtitle: {
    color: colors.textMuted,
    fontSize: type.small,
    marginTop: spacing.xs,
  },
  fab: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  fabText: {
    color: colors.onPrimary,
    fontSize: type.body,
    fontWeight: '700',
  },
});
