# Production Checklist — Debate App

## Performance Optimizations

### Already Implemented
- [x] `React.memo` on DebateCard, VoteBar, AudienceCounter, Button, Input, Avatar, StatsCard
- [x] `useCallback` on all event handlers in screens
- [x] FlatList: `removeClippedSubviews`, `maxToRenderPerBatch=10`, `windowSize=5`
- [x] `keyExtractor` with stable IDs
- [x] Zustand selectors (component-level subscriptions prevent re-renders)
- [x] Reanimated for VoteBar animations (runs on UI thread)
- [x] Firestore snapshot listeners (real-time, no polling)

### Before Launch
- [ ] Profile with React DevTools Profiler — check for unnecessary re-renders
- [ ] Add `React.memo` to any remaining list item components
- [ ] Image optimization: use WebP format for assets, lazy load user avatars
- [ ] Bundle analysis: `npx expo export` and check bundle size
- [ ] Enable Hermes engine (already default in Expo SDK 54)
- [ ] Test on low-end devices (Moto G, etc.)

## Security Hardening

### Already Implemented
- [x] Firestore rules: ownership checks, vote dedup, field restrictions
- [x] No hardcoded secrets (API keys in .env, gitignored)
- [x] Agora tokens generated server-side via Cloud Function
- [x] Cloud Function verifies Firebase Auth before issuing tokens
- [x] Input validation on all forms (email, password, username, topic)
- [x] Vote transaction prevents race conditions

### Before Launch
- [ ] Deploy Firestore security rules (`firebase deploy --only firestore:rules`)
- [ ] Deploy composite indexes (`firebase deploy --only firestore:indexes`)
- [ ] Rate limiting on Cloud Functions (use `enforceAppCheck` option)
- [ ] Enable Firebase App Check for additional client verification
- [x] Add `google-services.json` and `GoogleService-Info.plist` to .gitignore (done — commit only the `*.example` templates)
- [ ] Review Firestore rules with Firebase emulator (`firebase emulators:start`)
- [ ] Set Agora channel-level security (token required, no open channels)
- [ ] Enable Firebase Auth email verification flow
- [ ] Add account deletion capability (required by Apple App Store)

## Stability

### Before Launch
- [ ] Add Sentry or Crashlytics for crash reporting
- [ ] Test offline behavior (Firestore offline persistence is on by default)
- [ ] Handle Agora network reconnection (already have handler stubs)
- [ ] Test with slow 3G network throttling
- [ ] Test debate flow end-to-end: create → join → start → stream → vote → end
- [ ] Test concurrent voting (10+ users voting simultaneously)
- [ ] Verify cleanup: leave debate screen → check no lingering Agora connections
- [ ] Memory leak testing: navigate back and forth 20+ times

## Deployment

### Cloud Functions
- [ ] `cd functions && npm install`
- [ ] Create `functions/.env` with Agora credentials
- [ ] `firebase deploy --only functions`
- [ ] Note the Cloud Function URL and set `AGORA_TOKEN_SERVER_URL` in `.env`

### App Stores
- [ ] Configure EAS Submit for Google Play and App Store
- [ ] App icons (1024x1024 for iOS, adaptive icon for Android)
- [ ] Splash screen with proper branding
- [ ] Privacy policy URL (required for both stores)
- [ ] Terms of service URL

### Monitoring
- [ ] Firebase Performance Monitoring
- [ ] Firebase Analytics events (debate_created, debate_joined, vote_cast)
- [ ] Agora usage monitoring (minutes consumed)
- [ ] Set up billing alerts on Firebase and Agora
