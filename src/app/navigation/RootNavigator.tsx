import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../../features/auth/store/authStore';
import { LoadingOverlay } from '../../shared/components/LoadingOverlay';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { colors } from '../../shared/styles/theme';

const navigationTheme = {
  dark: true,
  colors: {
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.live,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' as const },
    medium: { fontFamily: 'System', fontWeight: '500' as const },
    bold: { fontFamily: 'System', fontWeight: '700' as const },
    heavy: { fontFamily: 'System', fontWeight: '900' as const },
  },
};

export function RootNavigator() {
  const initialized = useAuthStore((s) => s.initialized);
  const firebaseUser = useAuthStore((s) => s.firebaseUser);

  if (!initialized) {
    return <LoadingOverlay />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {firebaseUser ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
