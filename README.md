# ♟️ Campus Chess

> **Real-time competitive chess platform built for HBTU Kanpur students, architected to scale across colleges.**

[![Live App](https://img.shields.io/badge/Live-campus--chess--xi.vercel.app-10b981?style=for-the-badge)](https://campus-chess-xi.vercel.app)
![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Socket.io%20%7C%20Prisma-blue?style=for-the-badge)

---

## ✨ Features

- **Real-Time Socket.io Multiplayer**: Server-validated `chess.js` moves, synced clocks (`1+0`, `3+2`, `10+0`), Quick-Match queue, private rooms, challenge links, Offer Draw, and Rematch.
- **Pro Chessboard**: Drag-and-drop + click-to-move, full **premoves**, legal move indicators, pawn promotion picker, **5 board themes**, **Web Audio** sound effects, and mobile `touch-action: none`.
- **4-Tier Learning Hub & Puzzles**: **Basics → Intermediate → High → Legend** interactive lessons, curated tactical puzzles with Elo-style **Puzzle Rating** & streak, and client-side **Post-Game Analysis** (Eval Bar + Move Quality Badges + Retry from Mistake).
- **Arena Tournaments & Branch Leaderboard**: Live Arena tournaments with streak bonuses, automatic **College Winner** badge awarding, and **Branch vs. Branch** standings (`CSE`, `IT`, `ECE`, `EE`, `ME`, `CE`).

---

## 🏗️ Architecture

```
┌──────────────────────────┐      HTTPS / WSS      ┌──────────────────────────┐
│   Vercel (Frontend)      │ ◄───────────────────► │   Render (Backend)       │
│   React + Vite + Tailwind│                       │   Node + Express +       │
│   react-chessboard       │                       │   Socket.io + chess.js   │
└──────────────────────────┘                       └────────────┬─────────────┘
                                                                │ Prisma ORM
                                                                ▼
                                                   ┌──────────────────────────┐
                                                   │   Supabase (PostgreSQL)  │
                                                   │   (In-memory fallback)   │
                                                   └──────────────────────────┘
```

---

## 🚀 Local Development

```bash
# Terminal 1: Backend (http://localhost:3001)
cd server
npm install
npm run dev

# Terminal 2: Frontend (http://localhost:5173)
cd client
npm install
npm run dev
```
