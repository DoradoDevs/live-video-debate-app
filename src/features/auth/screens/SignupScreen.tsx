import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../shared/components/ScreenWrapper';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';
import { useAuthStore } from '../store/authStore';
import { validateSignupForm } from '../validation/authSchema';
import { spacing, typography } from '../../../shared/styles/theme';
import { AuthStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export function SignupScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    username?: string;
  }>({});
  const { signUp, loading } = useAuthStore();

  const handleSignup = useCallback(async () => {
    const validation = validateSignupForm(email, password, username);

    if (!validation.isValid) {
      setErrors({
        email: validation.email.error,
        password: validation.password.error,
        username: validation.username.error,
      });
      return;
    }

    setErrors({});
    try {
      await signUp(email.trim(), password, username.trim());
    } catch {
      Alert.alert('Signup Failed', 'Could not create account. Try again.');
    }
  }, [email, password, username, signUp]);

  return (
    <ScreenWrapper>
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join the debate community</Text>

        <Input
          label="Username"
          placeholder="Choose a username"
          value={username}
          onChangeText={setUsername}
          error={errors.username}
          autoCapitalize="none"
          autoCorrect={false}
        />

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
          placeholder="At least 8 characters"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
        />

        <Button
          title="Create Account"
          onPress={handleSignup}
          loading={loading}
          style={styles.button}
        />

        <Button
          title="Already have an account? Sign In"
          onPress={() => navigation.goBack()}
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
    textAlign: 'center',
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
