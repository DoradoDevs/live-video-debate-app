import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { agoraService } from '../../../services/agora/agoraService';

export function useStreamCleanup(isActive: boolean) {
  useEffect(() => {
    if (!isActive) return;

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        // Optionally mute or keep stream alive
        // For debates, we keep the stream alive in background
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [isActive]);

  // Cleanup engine on full unmount
  useEffect(() => {
    return () => {
      if (isActive) {
        agoraService.destroy();
      }
    };
  }, [isActive]);
}
