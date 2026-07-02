import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Button } from '../../../shared/components/Button';
import { LiveBadge } from '../components/LiveBadge';
import { VoteBar } from '../components/VoteBar';
import { LoadingOverlay } from '../../../shared/components/LoadingOverlay';
import { useDebateDetail } from '../hooks/useDebateDetail';
import { useLiveVotes } from '../hooks/useLiveVotes';
import { useDebateCrud } from '../hooks/useDebateCrud';
import { useAuthStore } from '../../auth/store/authStore';
import { formatTimestamp } from '../../../utils/formatters';
import { colors, spacing, typography, borderRadius } from '../../../shared/styles/theme';
import { DebateStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<DebateStackParamList, 'DebateDetail'>;

export function DebateDetailScreen({ route, navigation }: Props) {
  const { debateId } = route.params;
  const { debate } = useDebateDetail(debateId);
  const { percentA, percentB, total } = useLiveVotes(debateId);
  const { joinDebate, startDebate, deleteDebate, loading } = useDebateCrud();
  const profile = useAuthStore((s) => s.profile);

  const isCreator = debate?.creatorId === profile?.id;
  const isSideA = debate?.sideAUserId === profile?.id;
  const isSideB = debate?.sideBUserId === profile?.id;
  const isParticipant = isSideA || isSideB;
  const canJoin =
    debate?.status === 'scheduled' &&
    !debate.sideBUserId &&
    !isSideA;
  const canStart =
    debate?.status === 'scheduled' &&
    isCreator &&
    !!debate.sideBUserId;

  const handleJoin = useCallback(async () => {
    if (!profile) return;
    try {
      await joinDebate(debateId, profile.id);
    } catch {
      Alert.alert('Error', 'Failed to join debate.');
    }
  }, [debateId, profile, joinDebate]);

  const handleStart = useCallback(async () => {
    try {
      await startDebate(debateId);
    } catch {
      Alert.alert('Error', 'Failed to start debate.');
    }
  }, [debateId, startDebate]);

  const handleGoLive = useCallback(() => {
    navigation.navigate('LiveDebate', { debateId });
  }, [debateId, navigation]);

  const handleDelete = useCallback(() => {
    Alert.alert('Delete Debate', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteDebate(debateId);
          navigation.goBack();
        },
      },
    ]);
  }, [debateId, deleteDebate, navigation]);

  if (!debate) {
    return <LoadingOverlay />;
  }

  return (
    <ScreenWrapper>
      <View style={styles.content}>
        <View style={styles.statusRow}>
          {debate.status === 'live' && <LiveBadge />}
          <Text style={styles.statusText}>
            {debate.status === 'scheduled' && 'Scheduled'}
            {debate.status === 'completed' && 'Completed'}
          </Text>
        </View>

        <Text style={styles.topic}>{debate.topic}</Text>
        <Text style={styles.meta}>
          Created {formatTimestamp(debate.createdAt)}
        </Text>

        <View style={styles.sides}>
          <View style={styles.sideCard}>
            <Text style={[styles.sideLabel, { color: colors.sideA }]}>
              Side A
            </Text>
            <Text style={styles.sideUser}>
              {isSideA ? 'You' : debate.sideAUserId ? 'Joined' : 'Open'}
            </Text>
          </View>
          <View style={styles.sideCard}>
            <Text style={[styles.sideLabel, { color: colors.sideB }]}>
              Side B
            </Text>
            <Text style={styles.sideUser}>
              {isSideB ? 'You' : debate.sideBUserId ? 'Joined' : 'Open'}
            </Text>
          </View>
        </View>

        <VoteBar percentA={percentA} percentB={percentB} totalVotes={total} />

        <View style={styles.actions}>
          {canJoin && (
            <Button
              title="Join as Side B"
              onPress={handleJoin}
              loading={loading}
              variant="secondary"
            />
          )}
          {canStart && (
            <Button
              title="Start Debate"
              onPress={handleStart}
              loading={loading}
            />
          )}
          {(debate.status === 'live' && (isParticipant || true)) && (
            <Button
              title={isParticipant ? 'Enter Debate' : 'Watch Live'}
              onPress={handleGoLive}
            />
          )}
          {isCreator && debate.status === 'scheduled' && (
            <Button
              title="Delete"
              onPress={handleDelete}
              variant="outline"
              style={styles.deleteButton}
            />
          )}
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.xl,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statusText: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  topic: {
    ...typography.h1,
    marginBottom: spacing.sm,
  },
  meta: {
    ...typography.caption,
    marginBottom: spacing.xxl,
  },
  sides: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  sideCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  sideLabel: {
    ...typography.label,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  sideUser: {
    ...typography.bodySmall,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  deleteButton: {
    borderColor: colors.error,
  },
});
