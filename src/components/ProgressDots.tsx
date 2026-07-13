import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../theme';

export default function ProgressDots({ total, current }: { total: number; current: number }) {
  // Cap rendered dots so a 20-step chore doesn't overflow the screen.
  const maxDots = 10;
  if (total <= maxDots) {
    return (
      <View style={styles.row}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={[styles.dot, i <= current && styles.dotDone]} />
        ))}
      </View>
    );
  }
  // Fallback for long lists: single progress bar instead of dots.
  const pct = total <= 1 ? 1 : current / (total - 1);
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${Math.round(pct * 100)}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotDone: {
    backgroundColor: colors.primary,
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    backgroundColor: colors.primary,
  },
});
