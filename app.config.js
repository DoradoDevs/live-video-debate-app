// Expo dynamic config.
//
// All Firebase and Agora values are read from environment variables so that no
// project-specific credentials live in source control. Copy `.env.example` to
// `.env` and fill in the values from your own Firebase and Agora projects
// before building. See README.md for the full setup walkthrough.
//
// Note: Firebase *client* keys (the `AIza...` values in google-services.json /
// GoogleService-Info.plist) are public-by-design — they ship inside every APK
// and IPA. Real access control is enforced by the Firestore security rules and
// Firebase App Check, not by hiding these keys. See README.md > Security.

require('dotenv').config();

const env = process.env;

module.exports = {
  expo: {
    name: env.APP_NAME || 'Debate',
    slug: env.APP_SLUG || 'live-video-debate-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#0F0F1A',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: env.IOS_BUNDLE_IDENTIFIER || 'com.example.debate',
      googleServicesFile: env.GOOGLE_SERVICES_INFO_PLIST || './GoogleService-Info.plist',
      infoPlist: {
        NSCameraUsageDescription:
          'This app needs camera access for live video debates.',
        NSMicrophoneUsageDescription:
          'This app needs microphone access for live video debates.',
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      package: env.ANDROID_PACKAGE || 'com.example.debate',
      googleServicesFile: env.GOOGLE_SERVICES_JSON || './google-services.json',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0F0F1A',
      },
      edgeToEdgeEnabled: true,
      permissions: ['CAMERA', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS'],
    },
    plugins: ['@react-native-firebase/app', '@react-native-firebase/auth'],
    extra: {
      // EAS project id — set EAS_PROJECT_ID after running `eas init`.
      ...(env.EAS_PROJECT_ID
        ? { eas: { projectId: env.EAS_PROJECT_ID } }
        : {}),
      FIREBASE_API_KEY: env.FIREBASE_API_KEY,
      FIREBASE_AUTH_DOMAIN: env.FIREBASE_AUTH_DOMAIN,
      FIREBASE_PROJECT_ID: env.FIREBASE_PROJECT_ID,
      FIREBASE_STORAGE_BUCKET: env.FIREBASE_STORAGE_BUCKET,
      FIREBASE_MESSAGING_SENDER_ID: env.FIREBASE_MESSAGING_SENDER_ID,
      FIREBASE_APP_ID: env.FIREBASE_APP_ID,
      AGORA_APP_ID: env.AGORA_APP_ID || '',
      // Cloud Function URL that issues Agora tokens (see functions/index.js).
      AGORA_TOKEN_SERVER_URL: env.AGORA_TOKEN_SERVER_URL || '',
    },
    // Set EXPO_OWNER to your Expo account/organization when using EAS.
    ...(env.EXPO_OWNER ? { owner: env.EXPO_OWNER } : {}),
  },
};
