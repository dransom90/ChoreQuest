import React from 'react';
import { View, TextInput, Pressable, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius, type } from '../theme';

type Props = {
  index: number;
  content: string;
  onChange: (text: string) => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
};

export default function StepRow({ index, content, onChange, onRemove, onMoveUp, onMoveDown }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.number}>{index + 1}</Text>
      <TextInput
        style={styles.input}
        value={content}
        onChangeText={onChange}
        multiline
      />
      <View style={styles.controls}>
        <Pressable onPress={onMoveUp} hitSlop={8} disabled={!onMoveUp}>
          <Text style={[styles.controlText, !onMoveUp && styles.controlDisabled]}>↑</Text>
        </Pressable>
        <Pressable onPress={onMoveDown} hitSlop={8} disabled={!onMoveDown}>
          <Text style={[styles.controlText, !onMoveDown && styles.controlDisabled]}>↓</Text>
        </Pressable>
        <Pressable onPress={onRemove} hitSlop={8}>
          <Text style={[styles.controlText, styles.removeText]}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  number: {
    width: 24,
    textAlign: 'center',
    color: colors.primary,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  input: {
    flex: 1,
    fontSize: type.body,
    color: colors.text,
    marginHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  controls: {
    alignItems: 'center',
    gap: 4,
  },
  controlText: {
    fontSize: 16,
    color: colors.textMuted,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  controlDisabled: {
    opacity: 0.25,
  },
  removeText: {
    color: colors.danger,
  },
});
