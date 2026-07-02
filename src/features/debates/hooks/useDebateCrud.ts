import { useCallback, useState } from 'react';
import { debateService, voteService } from '../../../services/firebase';
import { CreateDebateInput } from '../../../types/debate';
import { VoteSide } from '../../../types/vote';

export function useDebateCrud() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createDebate = useCallback(async (input: CreateDebateInput) => {
    setLoading(true);
    setError(null);
    try {
      const debate = await debateService.createDebate(input);
      return debate;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create debate.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const joinDebate = useCallback(async (debateId: string, userId: string) => {
    setLoading(true);
    setError(null);
    try {
      await debateService.joinAsSideB(debateId, userId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to join debate.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const startDebate = useCallback(async (debateId: string) => {
    await debateService.startDebate(debateId);
  }, []);

  const endDebate = useCallback(async (debateId: string) => {
    await debateService.endDebate(debateId);
  }, []);

  const deleteDebate = useCallback(async (debateId: string) => {
    await debateService.deleteDebate(debateId);
  }, []);

  const castVote = useCallback(
    async (debateId: string, userId: string, side: VoteSide) => {
      setLoading(true);
      setError(null);
      try {
        await voteService.castVote({ debateId, userId, votedFor: side });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to cast vote.';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    error,
    createDebate,
    joinDebate,
    startDebate,
    endDebate,
    deleteDebate,
    castVote,
  };
}
