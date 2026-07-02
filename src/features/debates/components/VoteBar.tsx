import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography } from '../../../shared/styles/theme';

interface VoteBarProps {
  percentA: number;
  percentB: number;
  totalVotes: number;
}

export const VoteBar = memo(function VoteBar({
  percentA,
  percentB,
  totalVotes,
}: VoteBarProps) {
  const animatedStyleA = useAnimatedStyle(() => ({
    width: withTiming(`${percentA}%`, { duration: 400 }),
  }));

  const animatedStyleB = useAnimatedStyle(() => ({
    width: withTiming(`${percentB}%`, { duration: 400 }),
  }));

  return (
    <View style={styles.container}>
      <View style={styles.labels}>
        <Text style={[styles.percent, { color: colors.sideA }]}>
          Side A: {percentA}%
        </Text>
        <Text style={styles.total}>{totalVotes} votes</Text>
        <Text style={[styles.percent, { color: colors.sideB }]}>
          Side B: {percentB}%
        </Text>
      </View>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFillA, animatedStyleA]} />
        <Animated.View style={[styles.barFillB, animatedStyleB]} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  percent: {
    ...typography.bodySmall,
    fontWeight: '700',
  },
  total: {
    ...typography.caption,
  },
  barTrack: {
    height: 8,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surfaceLight,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  barFillA: {
    height: '100%',
    backgroundColor: colors.sideA,
  },
  barFillB: {
    height: '100%',
    backgroundColor: colors.sideB,
  },
});
