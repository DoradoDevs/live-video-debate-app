import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Debate } from '../../../types/debate';
import { LiveBadge } from './LiveBadge';
import { formatTimestamp } from '../../../utils/formatters';
import { colors, spacing, borderRadius, typography } from '../../../shared/styles/theme';

interface DebateCardProps {
  debate: Debate;
  onPress: (debateId: string) => void;
}

export const DebateCard = memo(function DebateCard({
  debate,
  onPress,
}: DebateCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(debate.id)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        {debate.status === 'live' && <LiveBadge />}
        <Text style={styles.status}>
          {debate.status === 'scheduled' ? 'Upcoming' : ''}
          {debate.status === 'completed' ? 'Ended' : ''}
        </Text>
      </View>
      <Text style={styles.topic} numberOfLines={2}>
        {debate.topic}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.meta}>
          {formatTimestamp(debate.createdAt)}
        </Text>
        <Text style={styles.votes}>
          {debate.votesSideA + debate.votesSideB} votes
        </Text>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  status: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  topic: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meta: {
    ...typography.caption,
  },
  votes: {
    ...typography.caption,
    color: colors.primary,
  },
});
