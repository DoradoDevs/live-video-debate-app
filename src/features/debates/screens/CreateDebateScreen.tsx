import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';
import { useDebateCrud } from '../hooks/useDebateCrud';
import { useAuthStore } from '../../auth/store/authStore';
import { validateCreateDebate } from '../validation/debateSchema';
import { spacing, typography } from '../../../shared/styles/theme';
import { DebateStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<DebateStackParamList, 'CreateDebate'>;

export function CreateDebateScreen({ navigation }: Props) {
  const [topic, setTopic] = useState('');
  const [error, setError] = useState<string | undefined>();
  const { createDebate, loading } = useDebateCrud();
  const profile = useAuthStore((s) => s.profile);

  const handleCreate = useCallback(async () => {
    const validation = validateCreateDebate(topic);
    if (!validation.isValid) {
      setError(validation.topic.error);
      return;
    }

    if (!profile) return;

    setError(undefined);
    try {
      const debate = await createDebate({
        topic: topic.trim(),
        sideAUserId: profile.id,
      });
      navigation.replace('DebateDetail', { debateId: debate.id });
    } catch {
      Alert.alert('Error', 'Failed to create debate.');
    }
  }, [topic, profile, createDebate, navigation]);

  return (
    <ScreenWrapper>
      <View style={styles.content}>
        <Text style={styles.title}>Create a Debate</Text>
        <Text style={styles.subtitle}>
          Choose a topic and take Side A
        </Text>

        <Input
          label="Debate Topic"
          placeholder="e.g. Is remote work better than office work?"
          value={topic}
          onChangeText={setTopic}
          error={error}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        <Button
          title="Create Debate"
          onPress={handleCreate}
          loading={loading}
          style={styles.button}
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
  title: {
    ...typography.h1,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.bodySmall,
    marginBottom: spacing.xxxl,
  },
  button: {
    marginTop: spacing.lg,
  },
});
