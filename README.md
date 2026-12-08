# MelodIQ - Frontend 🎵

> This repository contains the **React frontend** for MelodIQ, a daily music guessing game. Players log in with Spotify and play with their own playlists; music plays through the Spotify Web Playback SDK (Premium required). It communicates with a Node.js backend. The backend lives in a separate repository.

## 🎮 Project Overview

Players hear clips of songs and race to identify them as fast as possible. The faster the guess, the lower the score. Wrong guesses and skips add a time penalty. An optional hint system reveals progressively more information — each hint costs additional seconds.

Three play modes are supported:
- **Daily challenge** — the same songs for every player worldwide, reshuffled each midnight UTC using a seeded PRNG. Results are shareable (Wordle-style emoji grid).
- **Packs** — curated thematic collections (90s Rock, Reggaeton, etc.) with a fresh random shuffle on each play.
- **Sessions** — any of your own Spotify playlists, with a shareable session link.

## ⚡ Key Engineering Features

### 1. Playback via Spotify

`useSpotifyPlayer` loads the Web Playback SDK once per tab and turns the browser into a Spotify device. `useGamePlayback` asks the backend to play a track on that device (`PUT /api/spotify/play`). On mobile browsers, where the SDK is not supported, it falls back to Spotify Connect: music plays on the user's active Spotify app.

### 2. Precise Game Timer

The timer uses `requestAnimationFrame` instead of `setInterval` for sub-millisecond accuracy and to avoid timer drift.

- **Max-elapsed tracking:** Pausing and replaying a song does not reset the clock. `maxElapsedRef` tracks the furthest point reached — only time spent listening beyond the previous maximum counts.
- **Freeze on result:** When the player guesses or skips, the timer freezes at the current value. It is reset only when `next()` advances to the following track.

### 3. Spotify Authentication

"Conectar con Spotify" sends the browser to `/auth/login` (proxied to the backend), which runs the OAuth flow and sets a JWT in an HttpOnly cookie — the frontend never reads or stores the token. A global Axios interceptor catches any 401 response and redirects to `/login`, covering token expiry without per-component error handling.

### 4. Leaderboards with Game Detail Drawer

- **Four tabs:** Daily, Global, Session, Personal.
- **Personal tab:** History segmented by source (daily / pack / custom), per-category stats, and a daily streak counter.
- **Game detail drawer:** Clicking any leaderboard row slides in a panel with the full track-by-track breakdown — name, cover, result, and time decomposed into base time, penalty, and hint cost.

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 |
| Build tool | Vite 7 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 3 |
| HTTP | Axios (global 401 interceptor) |
| Audio | Spotify Web Playback SDK / Spotify Connect |

## 🗄️ Session Types

`SessionPlay` handles three sources transparently:

| Source | Load strategy | Replay |
| :--- | :--- | :--- |
| `daily` | `GET /api/daily` — returns today's session and the user's game | Blocked server-side (`alreadyCompleted`) |
| `pack` | `gameId` passed via `location.state` (created by `/api/packs/:slug/play`) | New shuffle each play |
| `custom` | `GET /api/session/:id` + `POST /api/session/:id/join` (idempotent) | Allowed |

## 🚀 How to Run

### Prerequisites
- Node.js v18+
- The backend server running (see backend README)

### Installation
```bash
git clone <repo>
cd melodiq
npm install
```

### Configuration

Create a `.env` file in the root:
```env
VITE_API_BASE=http://localhost:4000
VITE_FRONTEND_URL=http://localhost:5173
```

### Start the app
```bash
# Development (with HMR)
npm run dev

# Production build
npm run build
```

Open the app at `http://127.0.0.1:5173` (not `localhost`): Spotify only accepts loopback IP redirect URIs, and the login cookie must be set on the same host.

> The daily challenge and packs are hidden for now (they still use Deezer on the backend).
