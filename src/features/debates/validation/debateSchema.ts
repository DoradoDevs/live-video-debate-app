import { validateTopic, ValidationResult } from '../../../utils/validation';

interface CreateDebateValidation {
  topic: ValidationResult;
  isValid: boolean;
}

export function validateCreateDebate(topic: string): CreateDebateValidation {
  const topicResult = validateTopic(topic);
  return {
    topic: topicResult,
    isValid: topicResult.valid,
  };
}
