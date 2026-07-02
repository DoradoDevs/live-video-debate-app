import React, { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Debate } from '../../../types/debate';
import { DebateCard } from './DebateCard';
import { EmptyState } from '../../../shared/components/EmptyState';
import { spacing } from '../../../shared/styles/theme';

interface DebateListProps {
  debates: Debate[];
  onDebatePress: (debateId: string) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function DebateList({
  debates,
  onDebatePress,
  refreshing,
  onRefresh,
}: DebateListProps) {
  const renderItem = useCallback(
    ({ item }: { item: Debate }) => (
      <DebateCard debate={item} onPress={onDebatePress} />
    ),
    [onDebatePress],
  );

  const keyExtractor = useCallback((item: Debate) => item.id, []);

  return (
    <FlatList
      data={debates}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={
        debates.length === 0 ? styles.emptyContainer : styles.list
      }
      ListEmptyComponent={
        <EmptyState
          title="No debates yet"
          message="Be the first to create a debate topic!"
        />
      }
      refreshing={refreshing}
      onRefresh={onRefresh}
      removeClippedSubviews
      maxToRenderPerBatch={10}
      windowSize={5}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
  },
  emptyContainer: {
    flex: 1,
  },
});
