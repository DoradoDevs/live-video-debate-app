import { agoraService, AgoraRole } from '../../../services/agora/agoraService';
import { tokenService } from '../../../services/agora/tokenService';

// High-level streaming service that ties Agora to debate logic.
// This abstraction makes it easy to swap Agora for another provider.

interface StartStreamParams {
  debateId: string;
  uid: number;
  role: AgoraRole;
}

export const streamingService = {
  async startStream({ debateId, uid, role }: StartStreamParams): Promise<void> {
    const token = await tokenService.fetchToken({
      channelName: debateId,
      uid,
      role: role === 'broadcaster' ? 'publisher' : 'subscriber',
    });

    await agoraService.joinChannel({
      channelName: debateId,
      token: token || null,
      uid,
      role,
    });
  },

  async stopStream(): Promise<void> {
    await agoraService.leaveChannel();
  },

  async destroyEngine(): Promise<void> {
    await agoraService.destroy();
  },
};
