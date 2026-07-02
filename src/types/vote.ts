import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type VoteSide = 'A' | 'B';

export interface Vote {
  id: string;
  debateId: string;
  userId: string;
  votedFor: VoteSide;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface CastVoteInput {
  debateId: string;
  userId: string;
  votedFor: VoteSide;
}
