# Live Video Debate App

A React Native (Expo) mobile app for **1v1 live video debates with real-time
audience voting**. Two debaters go head-to-head on a live video stream while the
audience watches and votes in real time; when a debate ends, win/loss records
update automatically.

- **Streaming:** [Agora RTC](https://www.agora.io/) (one broadcaster per side,
  everyone else joins as audience).
- **Backend:** Firebase — Auth, Firestore (real-time data), and Cloud Functions
  v2 (Agora token minting + automatic win/loss updates).
- **Client:** React Native 0.81 / Expo SDK 54, TypeScript, Zustand, React
  Navigation.

> Firebase project ids, API keys, and Agora credentials have been removed from
> this repository. It is a template — bring your own Firebase and Agora projects
> and fill in `.env` (see [Setup](#setup)).

## Features

- **Auth** — email/password sign-up and login via Firebase Auth, with
  client-side validation (email format, password length, username rules).
- **Create / join debates** — one user creates a debate on a topic and takes
  Side A; another user joins as Side B. Firestore security rules restrict who
  can join and what fields they may write.
- **Live 1v1 video** — both debaters publish camera + mic through Agora;
  audience members subscribe as viewers. Stream lifecycle (join, leave, cleanup)
  is handled with dedicated hooks so connections don't leak on navigation.
- **Real-time audience voting** — viewers vote for Side A or Side B. Votes are
  written in a Firestore transaction keyed by the voter's UID, which makes each
  vote **idempotent (one vote per user, enforced server-side)**, and vote tallies
  update live for everyone via Firestore snapshot listeners.
- **Automatic records** — a Cloud Function watches for a debate flipping to
  `completed` and increments the winner's `wins` and the loser's `losses` in a
  single batched write. Clients cannot write `wins`/`losses` directly.
- **Profiles** — per-user win/loss stats.

## Architecture

```
src/
  app/            App shell: providers, navigation, error boundary
  config/         Typed env loader (reads Expo `extra` -> process.env)
  features/
    auth/         Login/signup screens, auth store, validation
    debates/      Create/list/detail screens, CRUD + live-vote hooks
    profile/      Profile screen + stats
    streaming/    Agora engine hook + stream cleanup
  services/
    agora/        Agora engine wrapper + token fetch
    firebase/     Auth + Firestore service layer
  shared/         Reusable UI components, hooks, styles
  types/          Shared TypeScript types
  utils/          Constants, formatters, validators

functions/        Firebase Cloud Functions (Agora token + win/loss updater)
firestore.rules   Firestore security rules (ownership, vote dedup, field locks)
firestore.indexes.json  Composite indexes
app.config.js     Dynamic Expo config — all secrets read from env
```

Feature-folder structure: each feature owns its screens, hooks, store, and
validation. Config flows from `.env` → `app.config.js` (`expo.extra`) →
`src/config/env.ts` (typed accessor) → the rest of the app.

## Prerequisites

- Node.js 20+
- A [Firebase](https://console.firebase.google.com/) project (Auth + Firestore
  + Cloud Functions; the Cloud Functions require the Blaze plan)
- An [Agora](https://console.agora.io/) project (App ID + App Certificate)
- Expo tooling: `npm install -g eas-cli` (only needed for native/EAS builds)
- The [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools`

## Setup

### 1. Install

```bash
git clone https://github.com/DoradoDevs/live-video-debate-app.git
cd live-video-debate-app
npm install
```

### 2. Create your Firebase project

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Enable **Authentication → Email/Password**.
3. Create a **Firestore** database.
4. Register an **Android app** and an **iOS app** (bundle/package id
   `com.example.debate`, or change it in `.env`).
5. Download the native config files and place them in the project root:
   - `google-services.json` (Android)
   - `GoogleService-Info.plist` (iOS)

   Templates are provided as `google-services.json.example` and
   `GoogleService-Info.plist.example`. The real files are **gitignored** — see
   [Security](#security) for why that's intentional but not strictly required.

### 3. Create your Agora project

1. Create a project in the [Agora console](https://console.agora.io/) with the
   **App Certificate enabled** (needed for token authentication).
2. Note the **App ID** and **App Certificate**.

### 4. Configure environment variables

```bash
cp .env.example .env
cp functions/.env.example functions/.env
```

Fill in `.env` with your Firebase client config and Agora App ID, and
`functions/.env` with your Agora App ID + **App Certificate** (the certificate
is a server-side secret and must never ship in the app). Set the default
Firebase project in `.firebaserc` (`your-firebase-project-id`) to your project
id, or run `firebase use --add`.

### 5. Deploy Firestore rules, indexes, and functions

```bash
# Deploy security rules and indexes BEFORE using the app publicly.
firebase deploy --only firestore:rules,firestore:indexes

# Deploy the Cloud Functions (Agora token endpoint + win/loss updater).
cd functions && npm install && cd ..
firebase deploy --only functions
```

After deploying, copy the `getAgoraToken` function URL (looks like
`https://getagoratoken-xxxxx.a.run.app`) into `AGORA_TOKEN_SERVER_URL` in `.env`.
Until you set it, the app runs Agora in **testing mode** with a null token,
which is fine for local development but must not be used in production.

### 6. Run

```bash
# Start the Expo dev server
npm start

# Or build/run a native dev client (react-native-agora needs a dev build,
# it does NOT run in Expo Go):
npm run android   # or: npm run ios
```

> **Note:** `react-native-agora` includes native code, so it cannot run in Expo
> Go. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/)
> (`expo-dev-client` is already included) or EAS Build.

## Security

**Firebase client keys are public-by-design.** The `AIza...` values in
`google-services.json` / `GoogleService-Info.plist` / `.env` are *client* API
keys. Google's own guidance is that these are not secrets — they are embedded in
every distributed app binary and cannot be hidden. This repo gitignores the real
native config files anyway (committing only `*.example` templates) so a fork
never carries someone else's project id, but the security of a Firebase app does
**not** depend on hiding them.

Real access control comes from:

- **Firestore security rules** (`firestore.rules`): users can only create/update
  their own profile; `wins`/`losses`/`email` are locked against client writes;
  debate creation and joining are field-restricted; votes are one-per-user
  (voteId == uid) and cannot be updated or deleted.
- **Server-side Agora tokens**: the client never holds the Agora App
  Certificate. Tokens are minted by a Cloud Function that first verifies the
  caller's Firebase ID token.
- **Recommended before production:** enable
  [Firebase App Check](https://firebase.google.com/docs/app-check) and turn on
  App Check enforcement for Firestore and Functions. See `PRODUCTION_CHECKLIST.md`.

The **Agora App Certificate** is a real secret. Keep it only in
`functions/.env` (gitignored) and in your Cloud Functions runtime config —
never in the mobile app.

See [`PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md) for the full
pre-launch hardening list (App Check, rate limiting, email verification, account
deletion, crash reporting, etc.). Note that several items there are **not yet
implemented** — this is a working reference app, not a turnkey production
service.

## Status & limitations

- This is a portfolio/reference implementation. The core flows (auth, create/
  join, live video, voting, automatic records) work, but production concerns
  listed in `PRODUCTION_CHECKLIST.md` (App Check, rate limiting, account
  deletion, crash reporting, moderation) are left as exercises.
- There is no automated test suite.
- Agora usage and Firebase Blaze usage are billable — set budget alerts.

## License

[MIT](./LICENSE) © 2026 DoradoDevs
