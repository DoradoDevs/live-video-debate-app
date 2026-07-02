import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface User {
  id: string;
  username: string;
  email: string;
  wins: number;
  losses: number;
  createdAt: FirebaseFirestoreTypes.Timestamp;
}

export interface CreateUserInput {
  username: string;
  email: string;
}

export interface UpdateUserInput {
  username?: string;
}
