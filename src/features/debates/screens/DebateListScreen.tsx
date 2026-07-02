import React, { useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Button } from '../../../shared/components/Button';
import { DebateList } from '../components/DebateList';
import { useDebates } from '../hooks/useDebates';
import { spacing, typography } from '../../../shared/styles/theme';
import { DebateStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<DebateStackParamList, 'DebateList'>;

export function DebateListScreen({ navigation }: Props) {
  const { debates, loading } = useDebates();

  const handleDebatePress = useCallback(
    (debateId: string) => {
      navigation.navigate('DebateDetail', { debateId });
    },
    [navigation],
  );

  const handleCreate = useCallback(() => {
    navigation.navigate('CreateDebate');
  }, [navigation]);

  return (
    <ScreenWrapper noPadding>
      <View style={styles.header}>
        <Text style={styles.title}>Debates</Text>
        <Button
          title="+ New"
          onPress={handleCreate}
          variant="primary"
          style={styles.createButton}
        />
      </View>
      <DebateList
        debates={debates}
        onDebatePress={handleDebatePress}
        refreshing={loading}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    ...typography.h1,
  },
  createButton: {
    height: 36,
    paddingHorizontal: spacing.lg,
  },
});
