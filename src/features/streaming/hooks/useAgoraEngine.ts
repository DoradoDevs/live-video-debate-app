import { useEffect, useRef, useState, useCallback } from 'react';
import { IRtcEngineEventHandler } from 'react-native-agora';
import { agoraService, AgoraRole } from '../../../services/agora/agoraService';
import { tokenService } from '../../../services/agora/tokenService';

interface UseAgoraEngineParams {
  channelName: string;
  uid: number;
  role: AgoraRole;
}

interface AgoraEngineState {
  joined: boolean;
  remoteUids: number[];
  error: string | null;
}

export function useAgoraEngine({ channelName, uid, role }: UseAgoraEngineParams) {
  const [state, setState] = useState<AgoraEngineState>({
    joined: false,
    remoteUids: [],
    error: null,
  });

  const handlerRef = useRef<IRtcEngineEventHandler | null>(null);

  const join = useCallback(async () => {
    try {
      const token = await tokenService.fetchToken({
        channelName,
        uid,
        role: role === 'broadcaster' ? 'publisher' : 'subscriber',
      });

      const handler: IRtcEngineEventHandler = {
        onJoinChannelSuccess: () => {
          setState((prev) => ({ ...prev, joined: true }));
        },
        onUserJoined: (_connection, remoteUid) => {
          setState((prev) => ({
            ...prev,
            remoteUids: [...prev.remoteUids.filter((u) => u !== remoteUid), remoteUid],
          }));
        },
        onUserOffline: (_connection, remoteUid) => {
          setState((prev) => ({
            ...prev,
            remoteUids: prev.remoteUids.filter((u) => u !== remoteUid),
          }));
        },
        onError: (_err, msg) => {
          setState((prev) => ({
            ...prev,
            error: msg ?? 'Agora error',
          }));
        },
      };

      handlerRef.current = handler;
      agoraService.registerEventHandler(handler);

      await agoraService.joinChannel({
        channelName,
        token: token || null,
        uid,
        role,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Failed to join channel.',
      }));
    }
  }, [channelName, uid, role]);

  const leave = useCallback(async () => {
    if (handlerRef.current) {
      agoraService.unregisterEventHandler(handlerRef.current);
      handlerRef.current = null;
    }
    await agoraService.leaveChannel();
    setState({ joined: false, remoteUids: [], error: null });
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (handlerRef.current) {
        agoraService.unregisterEventHandler(handlerRef.current);
      }
      agoraService.leaveChannel();
    };
  }, []);

  return {
    ...state,
    join,
    leave,
  };
}
