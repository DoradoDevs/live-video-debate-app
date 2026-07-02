import createAgoraRtcEngine, {
  ChannelProfileType,
  ClientRoleType,
  IRtcEngine,
  IRtcEngineEventHandler,
} from 'react-native-agora';
import { agoraConfig } from './config';

export type AgoraRole = 'broadcaster' | 'audience';

interface JoinChannelParams {
  channelName: string;
  token: string | null;
  uid: number;
  role: AgoraRole;
}

class AgoraService {
  private engine: IRtcEngine | null = null;
  private initialized = false;

  async initialize(): Promise<IRtcEngine> {
    if (this.engine && this.initialized) {
      return this.engine;
    }

    this.engine = createAgoraRtcEngine();

    this.engine.initialize({
      appId: agoraConfig.appId,
      channelProfile: ChannelProfileType.ChannelProfileLiveBroadcasting,
    });

    this.engine.enableVideo();
    this.initialized = true;

    return this.engine;
  }

  async joinChannel(params: JoinChannelParams): Promise<void> {
    const engine = await this.initialize();

    const clientRole =
      params.role === 'broadcaster'
        ? ClientRoleType.ClientRoleBroadcaster
        : ClientRoleType.ClientRoleAudience;

    engine.setClientRole(clientRole);

    if (params.role === 'broadcaster') {
      engine.startPreview();
    }

    engine.joinChannel(params.token ?? '', params.channelName, params.uid, {
      clientRoleType: clientRole,
      publishMicrophoneTrack: params.role === 'broadcaster',
      publishCameraTrack: params.role === 'broadcaster',
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });
  }

  async leaveChannel(): Promise<void> {
    if (!this.engine) return;
    this.engine.leaveChannel();
  }

  registerEventHandler(handler: IRtcEngineEventHandler): void {
    this.engine?.registerEventHandler(handler);
  }

  unregisterEventHandler(handler: IRtcEngineEventHandler): void {
    this.engine?.unregisterEventHandler(handler);
  }

  async destroy(): Promise<void> {
    if (!this.engine) return;
    this.engine.leaveChannel();
    this.engine.release();
    this.engine = null;
    this.initialized = false;
  }

  getEngine(): IRtcEngine | null {
    return this.engine;
  }
}

export const agoraService = new AgoraService();
