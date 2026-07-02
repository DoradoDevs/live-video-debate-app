import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Avatar } from '../../../shared/components/Avatar';
import { User } from '../../../types/user';
import { spacing, typography } from '../../../shared/styles/theme';

interface ProfileHeaderProps {
  user: User;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <Avatar username={user.username} size={80} />
      <Text style={styles.username}>{user.username}</Text>
      <Text style={styles.email}>{user.email}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  username: {
    ...typography.h2,
    marginTop: spacing.md,
  },
  email: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
  },
});
