import firebase from '@react-native-firebase/app';

// Firebase is configured via google-services.json (Android) and
// GoogleService-Info.plist (iOS), which are placed in the project
// root and referenced in app.json via the @react-native-firebase plugin.
//
// No manual initialization needed — the native SDKs auto-initialize
// from those config files.

export const firebaseApp = firebase.app();
