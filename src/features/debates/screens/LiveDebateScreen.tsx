import React, { useEffect, useCallback, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Button } from '../../../shared/components/Button';
import { VoteBar } from '../components/VoteBar';
import { LiveBadge } from '../components/LiveBadge';
import { AudienceCounter } from '../components/AudienceCounter';
import { DebateVideoLayout } from '../components/DebateVideoLayout';
import { LoadingOverlay } from '../../../shared/components/LoadingOverlay';
import { useDebateDetail } from '../hooks/useDebateDetail';
import { useLiveVotes } from '../hooks/useLiveVotes';
import { useDebateCrud } from '../hooks/useDebateCrud';
import { useAgoraEngine } from '../../streaming/hooks/useAgoraEngine';
import { useStreamCleanup } from '../../streaming/hooks/useStreamCleanup';
import { useAuthStore } from '../../auth/store/authStore';
import { VoteSide } from '../../../types/vote';
import { colors, spacing, typography } from '../../../shared/styles/theme';
import { DebateStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<DebateStackParamList, 'LiveDebate'>;

export function LiveDebateScreen({ route, navigation }: Props) {
  const { debateId } = route.params;
  const { debate } = useDebateDetail(debateId);
  const { percentA, percentB, total } = useLiveVotes(debateId);
  const { castVote, endDebate } = useDebateCrud();
  const profile = useAuthStore((s) => s.profile);
  const [hasVoted, setHasVoted] = useState(false);

  const isSideA = debate?.sideAUserId === profile?.id;
  const isSideB = debate?.sideBUserId === profile?.id;
  const isParticipant = isSideA || isSideB;
  const isCreator = debate?.creatorId === profile?.id;

  const role = isParticipant ? 'broadcaster' : 'audience';
  // Use a hash of the user ID as the Agora UID
  const agoraUid = profile
    ? Math.abs(profile.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 100000)
    : 0;

  const {
    joined,
    remoteUids,
    error: streamError,
    join,
    leave,
  } = useAgoraEngine({
    channelName: debateId,
    uid: agoraUid,
    role,
  });

  useStreamCleanup(joined);

  useEffect(() => {
    if (debate?.status === 'live') {
      join();
    }

    return () => {
      leave();
    };
  }, [debate?.status]);

  useEffect(() => {
    if (debate?.status === 'completed') {
      leave();
      Alert.alert('Debate Ended', 'This debate has concluded.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }
  }, [debate?.status, leave, navigation]);

  const handleVote = useCallback(
    async (side: VoteSide) => {
      if (!profile || hasVoted) return;
      try {
        await castVote(debateId, profile.id, side);
        setHasVoted(true);
      } catch {
        Alert.alert('Error', 'You may have already voted.');
        setHasVoted(true);
      }
    },
    [debateId, profile, hasVoted, castVote],
  );

  const handleEndDebate = useCallback(async () => {
    Alert.alert('End Debate', 'Are you sure you want to end this debate?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End',
        style: 'destructive',
        onPress: async () => {
          await endDebate(debateId);
        },
      },
    ]);
  }, [debateId, endDebate]);

  if (!debate) {
    return <LoadingOverlay />;
  }

  return (
    <ScreenWrapper noPadding>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <LiveBadge />
          <AudienceCounter count={remoteUids.length + (joined ? 1 : 0)} />
        </View>
        {isCreator && (
          <Button
            title="End"
            onPress={handleEndDebate}
            variant="outline"
            style={styles.endButton}
          />
        )}
      </View>

      {/* Topic */}
      <View style={styles.topicBar}>
        <Text style={styles.topic} numberOfLines={1}>
          {debate.topic}
        </Text>
      </View>

      {/* Video */}
      <View style={styles.videoContainer}>
        {joined ? (
          <DebateVideoLayout
            remoteUid={remoteUids[0] ?? null}
            isLocalSideA={isSideA}
          />
        ) : (
          <View style={styles.connecting}>
            <Text style={styles.connectingText}>
              {streamError ?? 'Connecting...'}
            </Text>
          </View>
        )}
      </View>

      {/* Vote Bar */}
      <View style={styles.voteSection}>
        <VoteBar percentA={percentA} percentB={percentB} totalVotes={total} />

        {!isParticipant && !hasVoted && (
          <View style={styles.voteButtons}>
            <Button
              title="Vote Side A"
              onPress={() => handleVote('A')}
              style={[styles.voteButton, { backgroundColor: colors.sideA }]}
            />
            <Button
              title="Vote Side B"
              onPress={() => handleVote('B')}
              style={[styles.voteButton, { backgroundColor: colors.sideB }]}
            />
          </View>
        )}

        {hasVoted && (
          <Text style={styles.votedText}>Your vote has been recorded</Text>
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  endButton: {
    height: 32,
    paddingHorizontal: spacing.md,
    borderColor: colors.error,
  },
  topicBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  topic: {
    ...typography.h3,
  },
  videoContainer: {
    flex: 1,
    backgroundColor: colors.black,
  },
  connecting: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectingText: {
    ...typography.bodySmall,
  },
  voteSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  voteButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  voteButton: {
    flex: 1,
  },
  votedText: {
    ...typography.caption,
    textAlign: 'center',
    color: colors.success,
    marginTop: spacing.sm,
  },
});
