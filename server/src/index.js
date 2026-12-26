import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';
import { initSocketManager } from './engine/socketManager.js';
import { repo } from './store/repository.js';

const app = express();
const server = http.createServer(app);

const ALLOWED_ORIGINS = [
  process.env.CLIENT_URL?.replace(/\/+$/, ''),
  'https://campus-chess-xi.vercel.app',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', store: repo.mode, timestamp: new Date().toISOString() });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Lightweight in-memory rate limiter for auth endpoints (20 req / 15 min per IP)
const authHits = new Map();
function authRateLimiter(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = authHits.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  authHits.set(ip, entry);
  if (entry.count > 20) {
    return res.status(429).json({ error: 'Too many auth attempts. Please wait a few minutes.' });
  }
  next();
}

app.use('/api/auth/login', authRateLimiter);
app.use('/api/auth/register', authRateLimiter);
app.use('/api/auth/signup', authRateLimiter);
app.use('/api/auth', authRoutes);
app.use('/api', apiRoutes);

const io = new Server(server, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  },
});

initSocketManager(io);

server.listen(PORT, () => {
  console.log(`♟️  Campus Chess Server running on http://localhost:${PORT} (${repo.mode} mode)`);
});
