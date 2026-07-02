import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { User } from '../../types/user';

export const authService = {
  getCurrentUser(): FirebaseAuthTypes.User | null {
    return auth().currentUser;
  },

  onAuthStateChanged(
    callback: (user: FirebaseAuthTypes.User | null) => void,
  ): () => void {
    return auth().onAuthStateChanged(callback);
  },

  async signUp(
    email: string,
    password: string,
    username: string,
  ): Promise<User> {
    const credential = await auth().createUserWithEmailAndPassword(
      email,
      password,
    );

    const userId = credential.user.uid;
    const now = firestore.Timestamp.now();

    const userData: Omit<User, 'id'> = {
      username,
      email,
      wins: 0,
      losses: 0,
      createdAt: now,
    };

    await firestore().collection('users').doc(userId).set(userData);

    return { id: userId, ...userData };
  },

  async signIn(email: string, password: string): Promise<FirebaseAuthTypes.User> {
    const credential = await auth().signInWithEmailAndPassword(email, password);
    return credential.user;
  },

  async signOut(): Promise<void> {
    await auth().signOut();
  },

  async resetPassword(email: string): Promise<void> {
    await auth().sendPasswordResetEmail(email);
  },
};
