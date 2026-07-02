import { create } from 'zustand';
import { Debate } from '../../../types/debate';

interface DebateState {
  debates: Debate[];
  currentDebate: Debate | null;
  loading: boolean;
  error: string | null;
  setDebates: (debates: Debate[]) => void;
  setCurrentDebate: (debate: Debate | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useDebateStore = create<DebateState>((set) => ({
  debates: [],
  currentDebate: null,
  loading: false,
  error: null,

  setDebates: (debates) => set({ debates }),
  setCurrentDebate: (debate) => set({ currentDebate: debate }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
