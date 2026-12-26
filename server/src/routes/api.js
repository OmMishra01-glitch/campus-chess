import express from 'express';
import { repo } from '../store/repository.js';
import { authMiddleware } from './auth.js';
import { getLiveGames } from '../engine/socketManager.js';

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

router.get('/games/live', (req, res) => {
  res.json({ games: getLiveGames() });
});

router.get('/leaderboard/branches', (req, res) => {
  const players = repo.getLeaderboard({ collegeId: req.query.collegeId || 'hbtu-kanpur' });
  const byBranch = new Map();
  for (const p of players) {
    if (!byBranch.has(p.branch)) byBranch.set(p.branch, []);
    byBranch.get(p.branch).push(p);
  }
  const branches = Array.from(byBranch.entries())
    .map(([branch, list]) => {
      const avgElo = Math.round(list.reduce((sum, u) => sum + u.elo, 0) / list.length);
      const top = [...list].sort((a, b) => b.elo - a.elo)[0];
      return {
        branch,
        avgElo,
        totalPlayers: list.length,
        topPlayer: top ? { name: top.name, username: top.username, elo: top.elo } : null,
      };
    })
    .sort((a, b) => b.avgElo - a.avgElo);
  res.json({ branches });
});

router.get('/tournaments', (req, res) => {
  repo.finalizeExpiredTournaments();
  res.json({ tournaments: repo.getTournaments() });
});

router.post('/tournaments', authMiddleware, (req, res) => {
  const { title, description, timeControl, durationMinutes, format } = req.body;
  if (!title) return res.status(400).json({ error: 'Tournament title is required' });
  const t = repo.createTournament({
    title,
    description,
    timeControl,
    durationMinutes,
    format,
    collegeId: req.user.collegeId,
  });
  res.status(201).json({ tournament: repo.getTournaments().find((item) => item.id === t.id) });
});

router.post('/tournaments/:id/join', authMiddleware, (req, res) => {
  const t = repo.joinTournament(req.params.id, req.user.id);
  if (!t) return res.status(404).json({ error: 'Tournament not found' });
  res.json({ tournament: repo.getTournaments().find((item) => item.id === t.id) });
});

router.post('/tournaments/:id/leave', authMiddleware, (req, res) => {
  const t = repo.leaveTournament(req.params.id, req.user.id);
  if (!t) return res.status(404).json({ error: 'Tournament not found' });
  res.json({ tournament: repo.getTournaments().find((item) => item.id === t.id) });
});

router.post('/users/me/badge', authMiddleware, (req, res) => {
  const { badge } = req.body;
  if (!badge) return res.status(400).json({ error: 'Badge name required' });
  const u = repo.awardBadge(req.user.id, badge);
  res.json({ tags: u.tags });
});

router.patch('/users/progress', authMiddleware, (req, res) => {
  const { puzzleRating, puzzleStreak, learningRating, completedLessons } = req.body;
  const u = repo.updateUserProgress(req.user.id, {
    puzzleRating,
    puzzleStreak,
    learningRating,
    completedLessons,
  });
  if (!u) return res.status(404).json({ error: 'User not found' });
  res.json({
    puzzleRating: u.puzzleRating ?? 500,
    puzzleStreak: u.puzzleStreak ?? 0,
    learningRating: u.learningRating ?? 500,
    completedLessons: u.completedLessons ?? [],
  });
});

export default router;
