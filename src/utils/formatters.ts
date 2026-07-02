import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export function formatTimestamp(
  timestamp: FirebaseFirestoreTypes.Timestamp | null,
): string {
  if (!timestamp) return '';
  const date = timestamp.toDate();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatVotePercentage(
  sideA: number,
  sideB: number,
): { percentA: number; percentB: number } {
  const total = sideA + sideB;
  if (total === 0) {
    return { percentA: 50, percentB: 50 };
  }
  return {
    percentA: Math.round((sideA / total) * 100),
    percentB: Math.round((sideB / total) * 100),
  };
}
