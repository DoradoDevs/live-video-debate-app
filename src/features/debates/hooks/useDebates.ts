import { useEffect } from 'react';
import { useDebateStore } from '../store/debateStore';
import { debateService } from '../../../services/firebase';
import { DebateStatus } from '../../../types/debate';

export function useDebates(status: DebateStatus | null = null) {
  const { debates, loading, error, setDebates, setLoading, setError } =
    useDebateStore();

  useEffect(() => {
    setLoading(true);

    const unsubscribe = debateService.onDebatesSnapshot(status, (data) => {
      setDebates(data);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, [status, setDebates, setLoading, setError]);

  return { debates, loading, error };
}
