import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type DebateStatus = 'scheduled' | 'live' | 'completed';

export interface Debate {
  id: string;
  topic: string;
  creatorId: string;
  sideAUserId: string;
  sideBUserId: string | null;
  status: DebateStatus;
  votesSideA: number;
  votesSideB: number;
  createdAt: FirebaseFirestoreTypes.Timestamp;
  startedAt: FirebaseFirestoreTypes.Timestamp | null;
  endedAt: FirebaseFirestoreTypes.Timestamp | null;
}

export interface CreateDebateInput {
  topic: string;
  sideAUserId: string;
}

export interface UpdateDebateInput {
  topic?: string;
  sideBUserId?: string;
  status?: DebateStatus;
  startedAt?: FirebaseFirestoreTypes.Timestamp;
  endedAt?: FirebaseFirestoreTypes.Timestamp;
}
