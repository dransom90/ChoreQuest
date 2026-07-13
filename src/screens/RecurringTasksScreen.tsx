import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getRecurringTasks } from '../lib/api';
import { Task } from '../types';
import { formatRelative, recurrenceLabel } from '../lib/dates';
import { colors, spacing, radius, type } from '../theme';
import type { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Recurring'>;

export default function RecurringTasksScreen({ navigation }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getRecurringTasks();
    setTasks(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={tasks}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ paddingTop: spacing.lg, paddingBottom: spacing.xl }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            No recurring chores yet. When creating a task, choose Daily, Weekly, or Monthly
            instead of One-time and it'll show up here.
          </Text>
        }
        renderItem={({ item }) => {
          const isDue = !item.next_due_at || new Date(item.next_due_at) <= new Date();
          return (
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('Focus', { taskId: item.id })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.meta}>
                  {recurrenceLabel(item.recurrence)}
                  {item.last_completed_at
                    ? ` · last done ${formatRelative(item.last_completed_at)}`
                    : ' · not started yet'}
                </Text>
              </View>
              {isDue ? (
                <View style={styles.dueBadge}>
                  <Text style={styles.dueBadgeText}>Due</Text>
                </View>
              ) : (
                <Text style={styles.nextDue}>
                  next {formatRelative(item.next_due_at)}
                </Text>
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    color: colors.textMuted,
    fontSize: type.body,
    lineHeight: 22,
    marginTop: spacing.lg,
  },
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
  title: {
    fontSize: type.body,
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    fontSize: type.small,
    color: colors.textMuted,
    marginTop: 4,
  },
  dueBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  dueBadgeText: {
    color: colors.onPrimary,
    fontSize: type.small,
    fontWeight: '700',
  },
  nextDue: {
    color: colors.textMuted,
    fontSize: type.small,
  },
});
