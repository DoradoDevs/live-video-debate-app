import {
  validateEmail,
  validatePassword,
  validateUsername,
  ValidationResult,
} from '../../../utils/validation';

interface SignupValidation {
  email: ValidationResult;
  password: ValidationResult;
  username: ValidationResult;
  isValid: boolean;
}

interface LoginValidation {
  email: ValidationResult;
  password: ValidationResult;
  isValid: boolean;
}

export function validateSignupForm(
  email: string,
  password: string,
  username: string,
): SignupValidation {
  const emailResult = validateEmail(email);
  const passwordResult = validatePassword(password);
  const usernameResult = validateUsername(username);

  return {
    email: emailResult,
    password: passwordResult,
    username: usernameResult,
    isValid: emailResult.valid && passwordResult.valid && usernameResult.valid,
  };
}

export function validateLoginForm(
  email: string,
  password: string,
): LoginValidation {
  const emailResult = validateEmail(email);
  const passwordResult = validatePassword(password);

  return {
    email: emailResult,
    password: passwordResult,
    isValid: emailResult.valid && passwordResult.valid,
  };
}
