import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';
import { useAuthStore } from '../store/authStore';
import { validateLoginForm } from '../validation/authSchema';
import { colors, spacing, typography } from '../../../shared/styles/theme';
import { AuthStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const { signIn, loading } = useAuthStore();

  const handleLogin = useCallback(async () => {
    const validation = validateLoginForm(email, password);

    if (!validation.isValid) {
      setErrors({
        email: validation.email.error,
        password: validation.password.error,
      });
      return;
    }

    setErrors({});
    try {
      await signIn(email.trim(), password);
    } catch {
      Alert.alert('Login Failed', 'Invalid email or password.');
    }
  }, [email, password, signIn]);

  return (
    <ScreenWrapper>
      <View style={styles.content}>
        <Text style={styles.title}>Debate</Text>
        <Text style={styles.subtitle}>Sign in to start debating</Text>

        <Input
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Input
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
        />

        <Button
          title="Sign In"
          onPress={handleLogin}
          loading={loading}
          style={styles.button}
        />

        <Button
          title="Create Account"
          onPress={() => navigation.navigate('Signup')}
          variant="ghost"
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  title: {
    ...typography.h1,
    fontSize: 36,
    textAlign: 'center',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.bodySmall,
    textAlign: 'center',
    marginBottom: spacing.xxxl,
  },
  button: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
});
