import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../../shared/styles/theme';

interface StatsCardProps {
  label: string;
  value: string | number;
  color?: string;
}

export const StatsCard = memo(function StatsCard({
  label,
  value,
  color = colors.primary,
}: StatsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  value: {
    ...typography.h2,
  },
  label: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});
