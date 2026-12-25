import express from 'express';
import { repo } from '../store/repository.js';
import { authMiddleware } from './auth.js';

const router = express.Router();

router.get('/colleges', (req, res) => {
  res.json({ colleges: repo.getColleges() });
});

router.get('/leaderboard', (req, res) => {
  const { collegeId = 'hbtu-kanpur', branch = 'all', year = 'all' } = req.query;
  const leaderboard = repo.getLeaderboard({ collegeId, branch, year });
  res.json({ leaderboard });
});

router.get('/users/:username', (req, res) => {
  const user = repo.getUserByUsername(req.params.username);
  if (!user) return res.status(404).json({ error: 'Player not found' });
  const { passwordHash, ...safe } = user;
  const games = repo.getUserGames(user.id);
  res.json({ user: safe, games });
});

router.get('/games/recent', (req, res) => {
  res.json({ games: repo.getRecentGames() });
});

router.get('/tournaments', (req, res) => {
  repo.finalizeExpiredTournaments();
  res.json({ tournaments: repo.getTournaments() });
});

router.post('/tournaments/:id/join', authMiddleware, (req, res) => {
  const t = repo.joinTournament(req.params.id, req.user.id);
  if (!t) return res.status(404).json({ error: 'Tournament not found' });
  res.json({ tournament: repo.getTournaments().find((item) => item.id === t.id) });
});

export default router;
