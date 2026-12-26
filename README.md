# ♟️ Campus Chess — HBTU Kanpur's Real-Time Chess & Tournament Platform

> **Real-time competitive chess, 4-tier learning hub, tactical puzzles, and campus tournaments built for HBTU Kanpur students and architected to scale across colleges.**

[![Web App](https://img.shields.io/badge/Web_App-campus--chess--xi.vercel.app-10b981?style=for-the-badge&logo=vercel)](https://campus-chess-xi.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend_API-Render-46E3B7?style=for-the-badge&logo=render)](https://campus-chess-zd4j.onrender.com/api/health)
[![Android APK](https://img.shields.io/badge/Android_APK-GitHub_Releases-3DDC84?style=for-the-badge&logo=android)](https://github.com/OmMishra01-glitch/campus-chess/releases/latest)

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat-square&logo=socketdotio&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_(Supabase)-316192?style=flat-square&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor_Android-119EFF?style=flat-square&logo=capacitor&logoColor=white)

---

## ✨ Key Features

- **Real-Time Play & Multi-Premove**: Server-validated `chess.js` moves, synced clocks (`1+0`, `3+2`, `10+0`), Quick-Match queue, private rooms, challenge links, **3-move FIFO premove queue**, right-click arrows & square highlights, **5 board themes**, **3 piece styles**, **Web Audio** sound effects, Offer Draw, and Rematch.
- **4-Tier Learning Hub & Puzzles**: **Basics → Intermediate → High → Legend** interactive lessons, curated tactical puzzles with Elo-style **Puzzle Rating** & streak, and a **Blunder Vault** ("Review My Mistakes") that saves your blunders from analyzed games.
- **Opening Explorer & Post-Game Analysis**: Live opening detection (*Italian Game*, *Sicilian Defense*, *Queen's Gambit*, *London System*, etc.), vertical Evaluation Bar, move quality badges (*Best* to *Blunder*), and **Retry from Mistake**.
- **4 Offline Campus Bots**: Client-side minimax + alpha-beta pruning AI (*Rookie Bot ~500*, *Hostel Champ ~900*, *Lab Tactician ~1300*, *HBTU Grandmaster ~1700+*).
- **Arena & Swiss Tournaments**: Live countdowns, auto-pairing queue, streak bonuses, **Arena / Swiss** format toggle, and automatic **College Winner** badge awarding.
- **Branch Standings & Shareable Profiles**: Covers all HBTU programmes (`CSE`, `CSE (AI & ML)`, `IT`, `ECE`, `EE`, `ME`, `Civil`, `CHE`, `Bio-Chemical`, `Biotech`, `Food Tech`, `BBA`, `MBA`, `B.Pharm`, `BS-MS`, `MCA`, `M.Tech`, `M.Sc`, `Ph.D.`), public `/player/:username` profiles with Elo graphs & 30-day heatmaps, **Weekly Leaderboard Share Cards**, and **Winner Certificates (PNG)**.
- **PWA + Capacitor Android App**: Installable standalone PWA (`manifest.json` + `sw.js`) and native Android project (`client/android/`).

---

## 🏗️ Tech Stack & Architecture

```
┌──────────────────────────┐      HTTPS / WSS      ┌──────────────────────────┐
│   Vercel / Android App   │ ◄───────────────────► │   Render (Backend)       │
│   React + Vite + Tailwind│                       │   Node + Express +       │
│   react-chessboard + Cap │                       │   Socket.io + chess.js   │
└──────────────────────────┘                       └────────────┬─────────────┘
                                                                │ Prisma ORM
                                                                ▼
                                                   ┌──────────────────────────┐
                                                   │   Supabase (PostgreSQL)  │
                                                   │   (In-memory fallback)   │
                                                   └──────────────────────────┘
```

---

## 🚀 Local Setup

### 1. Backend (`/server`)
```bash
cd server
npm install
# Optional: set DATABASE_URL in server/.env, then run:
npx prisma generate
npx prisma db push
npm run dev
```
*(If `DATABASE_URL` is unset, the server automatically runs with a seeded in-memory store.)*

### 2. Frontend (`/client`)
```bash
cd client
npm install
npm run dev
```

### 3. Android APK (Capacitor)
```bash
cd client
npm run build
npx cap sync android
# Open client/android in Android Studio -> Build -> Build Bundle(s) / APK(s) -> Build APK(s)
```
