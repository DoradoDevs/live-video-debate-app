import { LIMITS } from './constants';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateEmail(email: string): ValidationResult {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.trim()) {
    return { valid: false, error: 'Email is required.' };
  }
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Enter a valid email address.' };
  }
  return { valid: true };
}

export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { valid: false, error: 'Password is required.' };
  }
  if (password.length < LIMITS.PASSWORD_MIN_LENGTH) {
    return {
      valid: false,
      error: `Password must be at least ${LIMITS.PASSWORD_MIN_LENGTH} characters.`,
    };
  }
  return { valid: true };
}

export function validateUsername(username: string): ValidationResult {
  if (!username.trim()) {
    return { valid: false, error: 'Username is required.' };
  }
  if (username.length < LIMITS.USERNAME_MIN_LENGTH) {
    return {
      valid: false,
      error: `Username must be at least ${LIMITS.USERNAME_MIN_LENGTH} characters.`,
    };
  }
  if (username.length > LIMITS.USERNAME_MAX_LENGTH) {
    return {
      valid: false,
      error: `Username must be at most ${LIMITS.USERNAME_MAX_LENGTH} characters.`,
    };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return {
      valid: false,
      error: 'Username can only contain letters, numbers, and underscores.',
    };
  }
  return { valid: true };
}

export function validateTopic(topic: string): ValidationResult {
  if (!topic.trim()) {
    return { valid: false, error: 'Topic is required.' };
  }
  if (topic.length < LIMITS.TOPIC_MIN_LENGTH) {
    return {
      valid: false,
      error: `Topic must be at least ${LIMITS.TOPIC_MIN_LENGTH} characters.`,
    };
  }
  if (topic.length > LIMITS.TOPIC_MAX_LENGTH) {
    return {
      valid: false,
      error: `Topic must be at most ${LIMITS.TOPIC_MAX_LENGTH} characters.`,
    };
  }
  return { valid: true };
}
