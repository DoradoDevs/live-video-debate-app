# Architecture

This document describes the real architecture of the Live Video Debate App as
implemented in this repository. It is aimed at new contributors: it explains the
entry points, how the code is layered, how data and requests flow, what each key
module does, where data is stored, and which external services are involved.

For setup and environment configuration, see the [README](../README.md). For the
pre-launch hardening list, see [`PRODUCTION_CHECKLIST.md`](../PRODUCTION_CHECKLIST.md).

## Overview

The app is a **1v1 live video debate platform**. One user creates a debate on a
topic and becomes **Side A**; a second user joins as **Side B**. When the creator
starts the debate, both debaters publish camera + microphone over a live video
stream while everyone else joins as **audience**. Viewers vote for one side in
real time; when the debate ends, a server-side function tallies the votes and
updates each debater's win/loss record.

There are two runtimes:

- **Client** — a React Native (Expo SDK 54) / TypeScript app. It renders the UI,
  talks directly to Firebase Auth + Firestore via the `@react-native-firebase`
  native SDKs, and drives the Agora RTC engine for video.
- **Server** — Firebase Cloud Functions (v2, Node 20). Two functions: an HTTPS
  endpoint that mints short-lived Agora RTC tokens, and a Firestore trigger that
  updates win/loss records when a debate completes.

There is no custom application server, REST API, or database of the app's own.
State lives in **Firestore**, and it is the source of truth. The client reads it
through real-time snapshot listeners, so multiple devices stay in sync without
polling.

```mermaid
graph TD
    subgraph Client["React Native / Expo client"]
        UI["Screens & components"]
        Stores["Zustand stores<br/>(auth, debate)"]
        Hooks["Feature hooks<br/>(useDebates, useLiveVotes, useAgoraEngine, ...)"]
        FbSvc["Firebase service layer<br/>(authService, firestoreService)"]
        AgSvc["Agora service layer<br/>(agoraService, tokenService)"]
    end

    subgraph Firebase["Firebase (Google Cloud)"]
        Auth["Firebase Auth<br/>(email/password)"]
        FS[("Firestore<br/>users / debates / votes")]
        Rules["Security Rules"]
        FnToken["Cloud Function:<br/>getAgoraToken (HTTPS)"]
        FnComplete["Cloud Function:<br/>onDebateCompleted (trigger)"]
    end

    subgraph Agora["Agora Cloud"]
        RTC["Agora RTC<br/>(live audio/video)"]
    end

    UI --> Hooks --> Stores
    Hooks --> FbSvc
    Hooks --> AgSvc
    FbSvc --> Auth
    FbSvc --> FS
    FS -. enforced by .- Rules
    AgSvc -->|"Bearer ID token"| FnToken
    FnToken -->|"signed RTC token"| AgSvc
    AgSvc --> RTC
    FS -->|"status -> completed"| FnComplete
    FnComplete -->|"increment wins/losses"| FS
    FnToken -. verifies .-> Auth
```

## Layering & folder structure

The client is organized by **feature folder**. Each feature owns its screens,
hooks, store, and validation; shared primitives and cross-cutting services live
in dedicated top-level folders. TypeScript path aliases (`@features/*`,
`@shared/*`, `@services/*`, etc.) are declared in `tsconfig.json`.

```
src/
  app/                 App shell
    providers/         AppProviders (gesture + safe area), ErrorBoundary
    navigation/        RootNavigator, AuthNavigator, MainNavigator, types
  config/
    env.ts             Typed env accessor (reads Expo `extra`)
  features/
    auth/              LoginScreen, SignupScreen, AuthForm, useAuth, authStore, authSchema
    debates/           List/Detail/Create/Live screens, CRUD + live-vote hooks, debateStore
    profile/           ProfileScreen, ProfileHeader, StatsCard, useProfile
    streaming/         useAgoraEngine, useStreamCleanup, streamingService, streaming types
  services/
    agora/             agoraService (RTC engine wrapper), tokenService (token fetch), config
    firebase/          authService, firestoreService, config, barrel index
  shared/              Button, Input, Avatar, EmptyState, LoadingOverlay, ScreenWrapper,
                       useFirestoreQuery, useNetworkStatus, styles/theme
  types/               Debate, User, Vote, navigation types
  utils/               constants, formatters, validation

functions/             Firebase Cloud Functions (Agora token + win/loss updater)
```

The dependency direction is one-way: **screens → hooks → stores/services →
Firebase/Agora SDKs**. Screens never call the Firebase or Agora SDKs directly;
they go through the service layer, which keeps the vendor SDKs isolated behind a
small, swappable surface.

## Entry points & bootstrap

1. **`index.ts`** calls `registerRootComponent(App)` — the standard Expo entry
   point. It works both in a native dev build and (for non-native features) in
   Expo Go.
2. **`App.tsx`** wraps everything in `<AppProviders>` and renders
   `<AppContent>`, which mounts `useAuthListener()` and `<RootNavigator/>`.
3. **`AppProviders`** (`src/app/providers/AppProviders.tsx`) provides
   `GestureHandlerRootView`, `SafeAreaProvider`, and the top-level
   `ErrorBoundary`.
4. **`useAuthListener`** (`src/features/auth/hooks/useAuth.ts`) subscribes to
   Firebase `onAuthStateChanged`. On every auth change it stores the Firebase
   user, loads the matching Firestore profile, and flips the `initialized` flag
   in the auth store.
5. **`RootNavigator`** (`src/app/navigation/RootNavigator.tsx`) shows a
   `LoadingOverlay` until `initialized` is true, then renders either
   `AuthNavigator` (signed out) or `MainNavigator` (signed in), based on
   `firebaseUser` in the auth store.

### Configuration flow

Configuration flows from environment variables into the running app in a single,
explicit chain — no config value is hardcoded:

```
.env  →  app.config.js (expo.extra)  →  src/config/env.ts (typed accessor)  →  services
```

- **`app.config.js`** loads `dotenv`, then copies Firebase and Agora values from
  `process.env` into `expo.extra`. App identity (name, slug, bundle ids) and
  native config file paths are also read from env with sensible fallbacks.
- **`src/config/env.ts`** reads `Constants.expoConfig.extra` and exposes a typed
  `env` object. Firebase values use `getRequired()` and throw a clear error at
  startup if missing; Agora values use `getOptional()` so the app can boot in
  Firebase-only mode before Agora is wired up.

## Navigation

Navigation is React Navigation v7. The tree is:

```
RootNavigator (NavigationContainer, dark theme)
├── AuthNavigator (native stack)          # when signed out
│   ├── Login
│   └── Signup
└── MainNavigator (bottom tabs)           # when signed in
    ├── Debates  → DebateStackNavigator (native stack)
    │   ├── DebateList
    │   ├── DebateDetail
    │   ├── CreateDebate
    │   └── LiveDebate   (headerless, portrait-locked)
    └── Profile
```

Route params are typed in `src/types/navigation.ts` (re-exported via
`src/app/navigation/types.ts`).

## State management

State is split by concern:

- **Zustand stores** hold shared, cross-screen state:
  - `authStore` (`src/features/auth/store/authStore.ts`) — the Firebase user, the
    Firestore profile, loading/error flags, and the `initialized` gate, plus
    `signUp` / `signIn` / `signOut` actions that call `authService`.
  - `debateStore` (`src/features/debates/store/debateStore.ts`) — the list of
    debates and the currently viewed debate, with loading/error flags.
- **Local component state (`useState`)** holds screen-scoped concerns such as
  "has this user voted yet" in `LiveDebateScreen`.
- **Firestore snapshot listeners** are the real-time backbone. Hooks subscribe on
  mount and push results into either a store or local state, and always
  unsubscribe on unmount. Because Firestore is the source of truth, updates from
  the server (e.g. another user's vote, or a status change) propagate to all
  connected clients automatically.

## Service layer

### Firebase (`src/services/firebase/`)

- **`config.ts`** — `@react-native-firebase` auto-initializes from the native
  config files (`google-services.json` / `GoogleService-Info.plist`); this module
  just exposes `firebase.app()`. There is no manual Firebase config object in JS.
- **`authService.ts`** — email/password sign-up (also creates the Firestore
  `users/{uid}` profile with `wins`/`losses` = 0), sign-in, sign-out, password
  reset, and the `onAuthStateChanged` subscription.
- **`firestoreService.ts`** — the data access layer, split into three services:
  - `userService` — get/update a user and subscribe to a user's snapshot.
  - `debateService` — create/get/update/delete/list debates, `joinAsSideB`,
    `startDebate`, `endDebate`, and real-time listeners for a single debate and
    for the debate list (ordered by `createdAt` desc, `limit(50)`, optionally
    filtered by status).
  - `voteService` — `castVote` (a Firestore **transaction**), `getUserVote`, and
    a live vote-count listener.
- **`index.ts`** — barrel that re-exports the three services.

### Agora (`src/services/agora/`)

- **`config.ts`** — pulls the Agora App ID from `env`.
- **`agoraService.ts`** — a singleton wrapper around the `react-native-agora`
  `IRtcEngine`. It initializes the engine once (live-broadcasting profile, video
  enabled), joins/leaves a channel with the correct client role
  (`Broadcaster` vs `Audience`), registers/unregisters event handlers, and fully
  releases the engine on `destroy()`. Broadcasters publish mic + camera; audience
  members only subscribe.
- **`tokenService.ts`** — fetches a signed RTC token from the `getAgoraToken`
  Cloud Function. It attaches the caller's Firebase ID token as a
  `Bearer` header. If `AGORA_TOKEN_SERVER_URL` is unset, it logs a warning and
  returns an empty string so Agora runs in **testing mode with a null token**
  (development only).

The `streaming` feature adds a thin, higher-level layer on top:

- **`useAgoraEngine`** (`src/features/streaming/hooks/useAgoraEngine.ts`) — the
  hook that screens actually use. It fetches a token, wires up Agora event
  handlers (`onJoinChannelSuccess`, `onUserJoined`, `onUserOffline`, `onError`)
  into React state (`joined`, `remoteUids`, `error`), joins the channel, and
  tears everything down on unmount so connections and handlers don't leak.
- **`useStreamCleanup`** — listens for app background/foreground transitions and
  guarantees the Agora engine is destroyed when the live screen fully unmounts.
- **`streamingService`** — an alternative high-level facade tying Agora to debate
  ids; documents the intended provider-swap seam.

## Key data flows

### Auth

```
LoginScreen / SignupScreen
  → authStore.signIn / signUp
    → authService (Firebase Auth; signUp also writes users/{uid})
  → Firebase fires onAuthStateChanged
    → useAuthListener updates authStore (firebaseUser, profile, initialized)
      → RootNavigator swaps Auth ↔ Main
```

### Create / list / join / start a debate

- **List** — `DebateListScreen` uses `useDebates(status)`, which subscribes via
  `debateService.onDebatesSnapshot` and writes results into `debateStore`.
- **Create** — `CreateDebateScreen` validates the topic (`debateSchema` →
  `validateTopic`) and calls `useDebateCrud().createDebate`, which writes a new
  `debates` doc with `status: 'scheduled'`, `sideBUserId: null`, and zeroed vote
  counts.
- **Detail** — `DebateDetailScreen` uses `useDebateDetail(debateId)`
  (`onDebateSnapshot` → `debateStore.currentDebate`) plus `useLiveVotes`. It
  derives the viewer's role (creator / Side A / Side B / audience) and shows the
  right actions: join as Side B, start (creator, once Side B exists), enter/watch
  live, or delete (creator, while scheduled).
- **Join** — `joinDebate` → `debateService.joinAsSideB` sets `sideBUserId` to the
  joining user's uid (the only field a non-creator is allowed to write).
- **Start** — `startDebate` sets `status: 'live'` and `startedAt`, which the
  detail screen sees live and offers "Enter/Watch Live".

### Live debate & video

`LiveDebateScreen` is the heart of the app:

1. Derives the viewer's role: participants (`sideAUserId`/`sideBUserId`) are
   `broadcaster`, everyone else is `audience`.
2. Computes a deterministic numeric Agora UID by hashing the user id (Agora RTC
   requires numeric uids).
3. `useAgoraEngine` fetches a token and joins the channel named after the
   `debateId`. `useStreamCleanup` guards teardown.
4. `DebateVideoLayout` renders two `RtcSurfaceView` panes (Side A / Side B). The
   local broadcaster renders `uid: 0` (self); the remote debater renders the
   first entry in `remoteUids`.
5. When `status` flips to `completed` (creator pressed **End**), the screen
   leaves the channel and pops back.

### Voting

```
LiveDebateScreen.handleVote
  → useDebateCrud.castVote
    → voteService.castVote  (Firestore transaction)
        - reads debates/{id}/votes/{uid}; rejects if it already exists
        - writes the vote doc (id == uid → one vote per user)
        - increments debate.votesSideA or votesSideB atomically
  → useLiveVotes (onVotesSnapshot) updates the VoteBar live for everyone
```

Vote de-duplication is enforced in two independent places: the transaction's
existence check on the client, and the Firestore security rules (see below),
which require `voteId == request.auth.uid` and forbid updates/deletes.

### Completing a debate → win/loss records

The creator ends a debate (`endDebate` sets `status: 'completed'` + `endedAt`).
That write triggers the **`onDebateCompleted`** Cloud Function, which:

1. Fires only on the `scheduled/live → completed` transition (ignores docs that
   were already completed).
2. Compares `votesSideA` vs `votesSideB`.
3. In a single batched write, increments the winner's `wins` and the loser's
   `losses` via `FieldValue.increment(1)`. A tie changes nothing.

Because clients are forbidden from writing `wins`/`losses` directly (rules), this
server-side function is the only path that mutates records — which is why the
tally is trustworthy.

## Data stores

All persistent state lives in **Cloud Firestore**. Collections:

| Path | Doc id | Key fields | Written by |
| --- | --- | --- | --- |
| `users/{uid}` | Firebase Auth uid | `username`, `email`, `wins`, `losses`, `createdAt` | client creates on sign-up; `wins`/`losses` only by Cloud Function |
| `debates/{debateId}` | auto id | `topic`, `creatorId`, `sideAUserId`, `sideBUserId`, `status` (`scheduled`\|`live`\|`completed`), `votesSideA`, `votesSideB`, `createdAt`, `startedAt`, `endedAt` | creator (most fields); joiner (only `sideBUserId`) |
| `debates/{debateId}/votes/{uid}` | voter uid | `debateId`, `userId`, `votedFor` (`A`\|`B`), `createdAt` | voter (create only; never update/delete) |

Firestore also has **offline persistence on by default** (react-native-firebase),
so the app degrades gracefully on flaky networks.

**Indexes** (`firestore.indexes.json`): one composite index on `debates`
(`status ASC`, `createdAt DESC`) supports the filtered, ordered list query.

**Types** for these documents live in `src/types/` (`Debate`, `User`, `Vote`) and
are shared across the client. Collection/status/side string constants are
centralized in `src/utils/constants.ts`.

## Security model

Access control does **not** rely on hiding the Firebase client API key (which is
public-by-design and ships in every binary). It comes from three mechanisms:

1. **Firestore security rules** (`firestore.rules`):
   - Users can only create/update their **own** profile; `wins`, `losses`,
     `email`, and `createdAt` are locked against client writes.
   - Debate creation is field-restricted (creator must be the auth user and Side
     A, status must be `scheduled`, vote counts must start at 0). Only the creator
     can update/delete; a non-creator may write **only** `sideBUserId` to join as
     Side B, and only while it is empty.
   - Votes require `voteId == request.auth.uid` (one vote per user), the vote must
     be for `'A'` or `'B'`, and votes can never be updated or deleted.
2. **Server-side Agora tokens** — the Agora **App Certificate** never leaves the
   server. `getAgoraToken` verifies the caller's Firebase ID token before minting
   a short-lived (1 hour) RTC token with the requested publisher/subscriber role.
3. **Firebase App Check** (recommended, not yet enforced) — see
   `PRODUCTION_CHECKLIST.md`.

## External services & APIs

| Service | Used for | Where |
| --- | --- | --- |
| **Firebase Auth** | Email/password identity | `authService`, `useAuthListener` |
| **Cloud Firestore** | All app data + real-time sync | `firestoreService`, feature hooks |
| **Firebase Cloud Functions (v2)** | Agora token minting; win/loss updates | `functions/index.js` |
| **Agora RTC** | Live 1v1 audio/video + audience | `agoraService`, `react-native-agora` |
| **Expo / EAS** | Build & run the RN app | `app.config.js`, `eas.json` |

### Cloud Functions (`functions/index.js`)

- **`getAgoraToken`** (`onRequest`, CORS enabled) — an HTTPS endpoint. Requires an
  `Authorization: Bearer <Firebase ID token>` header, which it verifies with
  `admin.auth().verifyIdToken`. Given `{ channelName, uid, role }` it builds an
  RTC token with `agora-token`'s `RtcTokenBuilder.buildTokenWithUid` (publisher
  or subscriber role, 1-hour expiry) using the server-side `AGORA_APP_ID` and
  `AGORA_APP_CERTIFICATE` from `functions/.env`.
- **`onDebateCompleted`** (`onDocumentUpdated('debates/{debateId}')`) — the
  win/loss updater described above.

## Notable design choices

- **Firestore as the single source of truth.** No custom backend; snapshot
  listeners give real-time multi-client sync for free.
- **Idempotent voting** enforced twice (transaction + rules), keyed by uid.
- **Server-authoritative records.** `wins`/`losses` are only ever written by a
  Cloud Function, never trusted from the client.
- **Vendor SDKs behind a service layer.** Agora and Firebase are wrapped so the
  rest of the app depends on small internal interfaces, not the SDKs directly.
- **Explicit, fail-loud config.** Required env vars throw at startup rather than
  silently pointing at the wrong backend.
- **Careful stream lifecycle.** Dedicated hooks join/leave/destroy the Agora
  engine on mount, unmount, and app-state changes so connections don't leak on
  navigation.

## Known limitations

This is a portfolio / reference implementation. Several production concerns
(Firebase App Check enforcement, Cloud Function rate limiting, email
verification, account deletion, crash reporting, content moderation) are listed
but **not yet implemented** — see [`PRODUCTION_CHECKLIST.md`](../PRODUCTION_CHECKLIST.md).
There is also no automated test suite. Agora and Firebase Blaze usage are
billable; set budget alerts.
