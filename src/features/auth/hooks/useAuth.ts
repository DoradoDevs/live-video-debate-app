import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { authService, userService } from '../../../services/firebase';

export function useAuthListener() {
  const setFirebaseUser = useAuthStore((s) => s.setFirebaseUser);
  const setProfile = useAuthStore((s) => s.setProfile);
  const setInitialized = useAuthStore((s) => s.setInitialized);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged(async (user) => {
      setFirebaseUser(user);

      if (user) {
        const profile = await userService.getUser(user.uid);
        setProfile(profile);
      } else {
        setProfile(null);
      }

      setInitialized();
    });

    return unsubscribe;
  }, [setFirebaseUser, setProfile, setInitialized]);
}
