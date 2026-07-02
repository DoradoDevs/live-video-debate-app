import { useEffect } from 'react';
import { useDebateStore } from '../store/debateStore';
import { debateService } from '../../../services/firebase';

export function useDebateDetail(debateId: string) {
  const { currentDebate, setCurrentDebate, setLoading } = useDebateStore();

  useEffect(() => {
    setLoading(true);

    const unsubscribe = debateService.onDebateSnapshot(debateId, (debate) => {
      setCurrentDebate(debate);
      setLoading(false);
    });

    return () => {
      unsubscribe();
      setCurrentDebate(null);
    };
  }, [debateId, setCurrentDebate, setLoading]);

  return { debate: currentDebate };
}
