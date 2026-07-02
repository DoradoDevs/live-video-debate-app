import { useEffect, useState } from 'react';
import { voteService } from '../../../services/firebase';

interface VoteCounts {
  sideA: number;
  sideB: number;
}

export function useLiveVotes(debateId: string) {
  const [votes, setVotes] = useState<VoteCounts>({ sideA: 0, sideB: 0 });

  useEffect(() => {
    const unsubscribe = voteService.onVotesSnapshot(debateId, setVotes);
    return unsubscribe;
  }, [debateId]);

  const total = votes.sideA + votes.sideB;
  const percentA = total === 0 ? 50 : Math.round((votes.sideA / total) * 100);
  const percentB = total === 0 ? 50 : Math.round((votes.sideB / total) * 100);

  return {
    votes,
    total,
    percentA,
    percentB,
  };
}
