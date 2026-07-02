import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../styles/theme';

interface ScreenWrapperProps {
  children: ReactNode;
  style?: ViewStyle;
  noPadding?: boolean;
}

export function ScreenWrapper({ children, style, noPadding }: ScreenWrapperProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.container, !noPadding && styles.padded, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.lg,
  },
});
