import auth from '@react-native-firebase/auth';
import { env } from '../../config/env';

// Token server URL comes from AGORA_TOKEN_SERVER_URL in your .env — set it to
// the deployed `getAgoraToken` Cloud Function URL (looks like
// https://getagoratoken-xxxxx.a.run.app). Leave it empty during early
// development to run Agora in testing mode with a null token.
const TOKEN_SERVER_URL = env.agora.tokenServerUrl;

interface TokenRequest {
  channelName: string;
  uid: number;
  role: 'publisher' | 'subscriber';
}

interface TokenResponse {
  token: string;
}

export const tokenService = {
  async fetchToken(request: TokenRequest): Promise<string> {
    if (!TOKEN_SERVER_URL) {
      console.warn(
        '[Agora] No token server configured. Using null token (testing mode only).',
      );
      return '';
    }

    // Get Firebase ID token for authentication
    const currentUser = auth().currentUser;
    if (!currentUser) {
      throw new Error('Must be authenticated to get streaming token.');
    }
    const idToken = await currentUser.getIdToken();

    const response = await fetch(TOKEN_SERVER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Agora token: ${response.status}`);
    }

    const data = (await response.json()) as TokenResponse;
    return data.token;
  },
};
