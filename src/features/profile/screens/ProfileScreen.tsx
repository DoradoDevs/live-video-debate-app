import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Avatar } from '../../../shared/components/Avatar';
import { Button } from '../../../shared/components/Button';
import { useAuthStore } from '../../auth/store/authStore';
import { colors, spacing, typography, borderRadius } from '../../../shared/styles/theme';

export function ProfileScreen() {
  const { profile, signOut, loading } = useAuthStore();

  if (!profile) return null;

  const totalDebates = profile.wins + profile.losses;
  const winRate =
    totalDebates > 0 ? Math.round((profile.wins / totalDebates) * 100) : 0;

  return (
    <ScreenWrapper>
      <View style={styles.content}>
        <View style={styles.profileHeader}>
          <Avatar username={profile.username} size={80} />
          <Text style={styles.username}>{profile.username}</Text>
          <Text style={styles.email}>{profile.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{profile.wins}</Text>
            <Text style={styles.statLabel}>Wins</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{profile.losses}</Text>
            <Text style={styles.statLabel}>Losses</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{winRate}%</Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>
        </View>

        <View style={styles.spacer} />

        <Button
          title="Sign Out"
          onPress={signOut}
          variant="outline"
          loading={loading}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.xxxl,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  username: {
    ...typography.h2,
    marginTop: spacing.md,
  },
  email: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    ...typography.h2,
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
  spacer: {
    flex: 1,
  },
});
