import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../../shared/styles/theme';

interface AudienceCounterProps {
  count: number;
}

export const AudienceCounter = memo(function AudienceCounter({
  count,
}: AudienceCounterProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.count}>{count}</Text>
      <Text style={styles.label}>watching</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  count: {
    ...typography.bodySmall,
    color: colors.white,
    fontWeight: '600',
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
