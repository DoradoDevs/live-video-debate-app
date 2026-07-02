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

For a full walkthrough of the components, data/request flow, data stores, and
external services — with a diagram — see
[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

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

#### Environment variables

**Client (`.env`)** — read by `app.config.js` and exposed via `expo.extra`:

| Variable | Required | Description |
| --- | --- | --- |
| `FIREBASE_API_KEY` | Yes | Firebase client API key (public-by-design; see [Security](#security)). |
| `FIREBASE_AUTH_DOMAIN` | Yes | Firebase auth domain (`<project-id>.firebaseapp.com`). |
| `FIREBASE_PROJECT_ID` | Yes | Firebase project id. |
| `FIREBASE_STORAGE_BUCKET` | Yes | Firebase storage bucket. |
| `FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase messaging sender id. |
| `FIREBASE_APP_ID` | Yes | Firebase app id. |
| `AGORA_APP_ID` | No* | Agora App ID. Optional so the app can boot Firebase-only; **required for video**. |
| `AGORA_TOKEN_SERVER_URL` | No | Deployed `getAgoraToken` function URL. Empty = Agora testing mode (null token, dev only). |
| `EAS_PROJECT_ID` | No | EAS project id (from `eas init`); only for EAS builds. |
| `EXPO_OWNER` | No | Expo account/org name; only for EAS builds. |
| `GOOGLE_SERVICES_JSON` | No | Path override for `google-services.json` (default `./google-services.json`). |
| `GOOGLE_SERVICES_INFO_PLIST` | No | Path override for `GoogleService-Info.plist` (default `./GoogleService-Info.plist`). |
| `APP_NAME` / `APP_SLUG` | No | App display name / Expo slug overrides. |
| `ANDROID_PACKAGE` / `IOS_BUNDLE_IDENTIFIER` | No | Native package / bundle id overrides (default `com.example.debate`). |

The required Firebase vars throw a clear error at startup if missing
(`src/config/env.ts`), so a misconfigured build fails loudly.

**Server (`functions/.env`)** — read by the Cloud Functions runtime; never
shipped in the app:

| Variable | Required | Description |
| --- | --- | --- |
| `AGORA_APP_ID` | Yes | Agora App ID. |
| `AGORA_APP_CERTIFICATE` | Yes | **Secret.** Signs short-lived RTC tokens. Keep server-side only. |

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

## Usage

Once the app is running and a user is signed in, a debate moves through three
statuses — `scheduled` → `live` → `completed`:

1. **Sign up / log in** with email + password (Debates tab requires auth).
2. **Create a debate** — enter a topic; you become **Side A** and the debate is
   `scheduled` with the Side B slot open.
3. **A second user joins** the debate as **Side B** from its detail screen.
4. **Start the debate** — as the creator, once Side B has joined, tap *Start*.
   The status flips to `live` and both debaters can enter the live screen.
5. **Go live** — both debaters publish camera + mic; everyone else joins as
   **audience** and watches the 1v1 video.
6. **Vote** — audience members vote for Side A or Side B (one vote per user,
   enforced server-side). Tallies update live for everyone.
7. **End** — the creator ends the debate; status becomes `completed`, and a
   Cloud Function tallies the votes and updates each debater's win/loss record.

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for how each step maps to
screens, hooks, services, and Firestore documents.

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
