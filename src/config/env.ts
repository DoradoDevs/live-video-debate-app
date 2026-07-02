import Constants from 'expo-constants';

interface EnvConfig {
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  agora: {
    appId: string;
    tokenServerUrl: string;
  };
}

const extra = () => Constants.expoConfig?.extra ?? {};

// Required env var — throws early with a clear message if unset, so a
// misconfigured build fails loudly instead of silently talking to the wrong
// backend. Values are injected via app.config.js `extra` from process.env.
const getRequired = (key: string): string => {
  const value = extra()[key] as string | undefined;
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}. ` +
        'Copy .env.example to .env and fill it in (see README.md).',
    );
  }
  return value;
};

// Optional env var — returns a fallback when unset.
const getOptional = (key: string, fallback = ''): string => {
  const value = extra()[key] as string | undefined;
  return value ?? fallback;
};

export const env: EnvConfig = {
  firebase: {
    apiKey: getRequired('FIREBASE_API_KEY'),
    authDomain: getRequired('FIREBASE_AUTH_DOMAIN'),
    projectId: getRequired('FIREBASE_PROJECT_ID'),
    storageBucket: getRequired('FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: getRequired('FIREBASE_MESSAGING_SENDER_ID'),
    appId: getRequired('FIREBASE_APP_ID'),
  },
  agora: {
    // Optional so the app can boot in Firebase-only dev before Agora is set up.
    appId: getOptional('AGORA_APP_ID'),
    tokenServerUrl: getOptional('AGORA_TOKEN_SERVER_URL'),
  },
};
