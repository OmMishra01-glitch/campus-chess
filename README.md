# ♟️ Campus Chess

> **Real-time competitive chess platform built for HBTU Kanpur students, architected to scale across colleges.**

![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Socket.io%20%7C%20Prisma-blue?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

Campus Chess is a sleek, dark-mode, mobile-first chess platform inspired by Linear and Lichess. Students sign up with their `@hbtu.ac.in` email, start at **500 Elo**, compete in real-time Bullet/Blitz/Rapid games, earn dynamic campus titles, climb the branch/year leaderboard, learn tactical motifs, and battle in Arena tournaments.

---

## ✨ Key Features

- **Campus-Verified Profiles & Multi-College Architecture**: Extensible `colleges` table seeded with **HBTU Kanpur** (`@hbtu.ac.in`). Every new student starts at **500 Elo**.
- **Real-Time Multiplayer Chess**:
  - Server-authoritative `chess.js` move validation (zero client-side cheating).
  - Synced server-authoritative chess clocks (`1+0` Bullet, `3+2` Blitz, `10+0` Rapid).
  - Quick-Match queue, Custom Room creation, and **Challenge a Friend** shareable links.
  - Disconnect/reconnect handling and post-game Elo delta modal.
- **Elo Rating Engine**:
  - Standard Elo formula: $E_A = \frac{1}{1 + 10^{(R_B - R_A)/400}}$, $R'_A = R_A + K(S_A - E_A)$.
  - Provisional `K = 40` for the first 10 games, `K = 24` thereafter.
- **Custom Campus Tags & Titles**:
  - **Elo Tiers**: `500–699` Campus Novice, `700–899` Rook Rookie, `900–1099` Hostel Tactician, `1100–1299` Campus Candidate, `1300+` **College Master**.
  - **Dynamic Badges**: **College Champion** (#1 on campus), **College Winner** (latest tournament winner), **Streak King** (highest win streak), **Giant Killer** (beat an opponent 200+ Elo higher).
- **Interactive Learning Hub ("Learn")**:
  - Live interactive board with step-by-step tactical motifs (Forks, Pins, Skewers, Back-Rank Mate, Opening Principles).
  - Post-game PGN replay viewer to step forward/backward through completed games.
- **Arena Tournaments**:
  - Live countdowns, auto-pairing queue, streak bonus points, live standings, and automatic **College Winner** tag awarding.
- **Zero-Config Local Startup**:
  - Includes an automatic **in-memory fallback store** seeded with realistic HBTU Kanpur players, games, and tournaments if `DATABASE_URL` is not configured.

---

## 🏗️ Architecture

```
campus-chess/
├── client/                 # React + Vite + Tailwind CSS + react-chessboard
│   ├── src/
│   │   ├── components/     # Navbar, Badges, GameOverModal, PgnViewer
│   │   ├── context/        # AuthContext, SocketContext
│   │   ├── pages/          # Dashboard, Play, Learn, Tournaments, Leaderboard, Profile
│   │   └── data/           # Interactive chess lessons & tactical puzzles
├── server/                 # Node.js + Express + Socket.io + chess.js
│   ├── prisma/             # PostgreSQL schema (Supabase/Neon ready)
│   └── src/
│       ├── engine/         # Elo calculator, Tag engine, Socket game & clock manager
│       ├── store/          # Unified repository (Prisma + automatic In-Memory fallback)
│       └── routes/         # Auth, Games, Leaderboard, Tournaments
└── .env.example
```

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
# Terminal 1 - Server
cd server
npm install

# Terminal 2 - Client
cd client
npm install
```

### 2. Run Locally (Zero-Config In-Memory Mode)
No database setup is required to run out of the box! The server automatically uses a seeded in-memory store if `DATABASE_URL` is unset.

```bash
# Terminal 1: Start Backend (http://localhost:3001)
cd server && npm run dev

# Terminal 2: Start Frontend (http://localhost:5173)
cd client && npm run dev
```

### 3. (Optional) Connect PostgreSQL (Supabase / Neon)
1. Copy `.env.example` to `server/.env` and set `DATABASE_URL`.
2. Push schema and generate Prisma client:
   ```bash
   cd server
   npx prisma generate
   npx prisma db push
   ```
