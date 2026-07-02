import { create } from 'zustand';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { User } from '../../../types/user';
import { authService } from '../../../services/firebase';

interface AuthState {
  firebaseUser: FirebaseAuthTypes.User | null;
  profile: User | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  signUp: (email: string, password: string, username: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setFirebaseUser: (user: FirebaseAuthTypes.User | null) => void;
  setProfile: (profile: User | null) => void;
  setInitialized: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  firebaseUser: null,
  profile: null,
  loading: false,
  initialized: false,
  error: null,

  signUp: async (email, password, username) => {
    set({ loading: true, error: null });
    try {
      const profile = await authService.signUp(email, password, username);
      set({ profile, loading: false });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sign up failed.';
      set({ error: message, loading: false });
      throw err;
    }
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      await authService.signIn(email, password);
      set({ loading: false });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sign in failed.';
      set({ error: message, loading: false });
      throw err;
    }
  },

  signOut: async () => {
    set({ loading: true, error: null });
    try {
      await authService.signOut();
      set({ firebaseUser: null, profile: null, loading: false });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Sign out failed.';
      set({ error: message, loading: false });
    }
  },

  setFirebaseUser: (user) => set({ firebaseUser: user }),
  setProfile: (profile) => set({ profile }),
  setInitialized: () => set({ initialized: true }),
  clearError: () => set({ error: null }),
}));
