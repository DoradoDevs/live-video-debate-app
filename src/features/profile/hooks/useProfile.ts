import { useEffect, useState } from 'react';
import { userService } from '../../../services/firebase';
import { User } from '../../../types/user';

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const unsubscribe = userService.onUserSnapshot(userId, (user) => {
      setProfile(user);
      setLoading(false);
    });

    return unsubscribe;
  }, [userId]);

  return { profile, loading };
}
