import bcrypt from 'bcryptjs';
import { recomputeCampusTags, DYNAMIC_TAGS } from '../engine/tags.js';

// Seeded In-Memory Store (automatic fallback when DATABASE_URL is not set)
const colleges = [
  {
    id: 'hbtu-kanpur',
    name: 'Harcourt Butler Technical University',
    shortName: 'HBTU Kanpur',
    domain: 'hbtu.ac.in',
    city: 'Kanpur',
  },
  {
    id: 'iit-kanpur',
    name: 'Indian Institute of Technology Kanpur',
    shortName: 'IIT Kanpur',
    domain: 'iitk.ac.in',
    city: 'Kanpur',
  },
];

const defaultHash = bcrypt.hashSync('campus123', 10);

const users = [
  {
    id: 'u-1',
    email: 'aarav.cse@hbtu.ac.in',
    passwordHash: defaultHash,
    name: 'Aarav Sharma',
    username: 'aarav_gm',
    branch: 'CSE',
    year: 3,
    elo: 1385,
    peakElo: 1410,
    gamesPlayed: 42,
    wins: 29,
    losses: 9,
    draws: 4,
    winStreak: 5,
    bestStreak: 8,
    tags: [DYNAMIC_TAGS.COLLEGE_CHAMPION, DYNAMIC_TAGS.STREAK_KING],
    collegeId: 'hbtu-kanpur',
  },
  {
    id: 'u-2',
    email: 'priya.it@hbtu.ac.in',
    passwordHash: defaultHash,
    name: 'Priya Verma',
    username: 'priya_tactics',
    branch: 'IT',
    year: 4,
    elo: 1240,
    peakElo: 1265,
    gamesPlayed: 31,
    wins: 20,
    losses: 8,
    draws: 3,
    winStreak: 2,
    bestStreak: 6,
    tags: [DYNAMIC_TAGS.COLLEGE_WINNER],
    collegeId: 'hbtu-kanpur',
  },
  {
    id: 'u-3',
    email: 'rohan.ece@hbtu.ac.in',
    passwordHash: defaultHash,
    name: 'Rohan Gupta',
    username: 'rohan_blitz',
    branch: 'ECE',
    year: 2,
    elo: 1055,
    peakElo: 1080,
    gamesPlayed: 24,
    wins: 14,
    losses: 8,
    draws: 2,
    winStreak: 1,
    bestStreak: 4,
    tags: [DYNAMIC_TAGS.GIANT_KILLER],
    collegeId: 'hbtu-kanpur',
  },
  {
    id: 'u-4',
    email: 'ananya.me@hbtu.ac.in',
    passwordHash: defaultHash,
    name: 'Ananya Singh',
    username: 'ananya_knight',
    branch: 'ME',
    year: 1,
    elo: 820,
    peakElo: 835,
    gamesPlayed: 15,
    wins: 8,
    losses: 6,
    draws: 1,
    winStreak: 0,
    bestStreak: 3,
    tags: [],
    collegeId: 'hbtu-kanpur',
  },
  {
    id: 'u-5',
    email: 'kabir.che@hbtu.ac.in',
    passwordHash: defaultHash,
    name: 'Kabir Mishra',
    username: 'kabir_rook',
    branch: 'CHE',
    year: 2,
    elo: 640,
    peakElo: 660,
    gamesPlayed: 9,
    wins: 4,
    losses: 4,
    draws: 1,
    winStreak: 1,
    bestStreak: 2,
    tags: [],
    collegeId: 'hbtu-kanpur',
  },
];

const games = [
  {
    id: 'g-seed-1',
    roomCode: 'HBTU01',
    whiteId: 'u-1',
    blackId: 'u-2',
    timeControl: '3+2',
    fen: 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4',
    pgn: '1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#',
    status: 'completed',
    result: '1-0',
    resultReason: 'checkmate',
    whiteEloBefore: 1372,
    blackEloBefore: 1253,
    whiteEloDelta: 13,
    blackEloDelta: -13,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    endedAt: new Date(Date.now() - 1000 * 60 * 60 * 3 + 180000).toISOString(),
  },
  {
    id: 'g-seed-2',
    roomCode: 'HBTU02',
    whiteId: 'u-3',
    blackId: 'u-1',
    timeControl: '1+0',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2',
    pgn: '1. f3 e5 2. g4 Qh4#',
    status: 'completed',
    result: '0-1',
    resultReason: 'checkmate',
    whiteEloBefore: 1062,
    blackEloBefore: 1378,
    whiteEloDelta: -7,
    blackEloDelta: 7,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    endedAt: new Date(Date.now() - 1000 * 60 * 60 * 12 + 45000).toISOString(),
  },
];

const now = Date.now();
const tournaments = [
  {
    id: 't-active-1',
    title: 'HBTU Hostel Night Arena',
    description: 'Fast-paced 3+2 Blitz Arena for all HBTU Kanpur students. Streak bonuses active!',
    timeControl: '3+2',
    status: 'active',
    startsAt: new Date(now - 1000 * 60 * 15).toISOString(),
    endsAt: new Date(now + 1000 * 60 * 45).toISOString(),
    winnerId: null,
    collegeId: 'hbtu-kanpur',
    participants: [
      { userId: 'u-1', score: 8, gamesPlayed: 3, winStreak: 3 },
      { userId: 'u-2', score: 6, gamesPlayed: 3, winStreak: 1 },
      { userId: 'u-3', score: 4, gamesPlayed: 2, winStreak: 2 },
    ],
  },
  {
    id: 't-upcoming-1',
    title: 'HBTU Weekend Rapid Open',
    description: '10+0 Rapid Arena. Winner earns the prestigious College Winner badge.',
    timeControl: '10+0',
    status: 'upcoming',
    startsAt: new Date(now + 1000 * 60 * 60 * 24).toISOString(),
    endsAt: new Date(now + 1000 * 60 * 60 * 26).toISOString(),
    winnerId: null,
    collegeId: 'hbtu-kanpur',
    participants: [{ userId: 'u-1', score: 0, gamesPlayed: 0, winStreak: 0 }],
  },
];

recomputeCampusTags(users);

export const repo = {
  mode: process.env.DATABASE_URL ? 'postgresql-fallback-ready' : 'in-memory',

  getColleges() {
    return colleges;
  },

  getCollegeByDomain(domain) {
    return colleges.find((c) => c.domain.toLowerCase() === domain.toLowerCase());
  },

  getUserByEmail(email) {
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  getUserByUsername(username) {
    return users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  },

  getUserById(id) {
    return users.find((u) => u.id === id);
  },

  getUserByRollNo(rollNo) {
    if (!rollNo) return null;
    return users.find((u) => u.collegeRollNo && u.collegeRollNo.toLowerCase() === rollNo.toLowerCase());
  },

  createUser({ email, passwordHash, name, username, branch, year, collegeId, collegeRollNo = null, emailVerified = false }) {
    const user = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      email: email.toLowerCase(),
      passwordHash,
      name,
      username,
      branch: branch || 'CSE',
      year: Number(year) || 1,
      elo: 500,
      peakElo: 500,
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      winStreak: 0,
      bestStreak: 0,
      tags: [],
      puzzleRating: 500,
      puzzleStreak: 0,
      learningRating: 500,
      completedLessons: [],
      emailVerified,
      otpCode: null,
      otpExpiresAt: null,
      otpAttempts: 0,
      otpLastSentAt: null,
      collegeRollNo: collegeRollNo || null,
      collegeId,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    recomputeCampusTags(users);
    return user;
  },

  getLeaderboard({ collegeId, branch, year }) {
    let list = [...users];
    if (collegeId && collegeId !== 'all') {
      list = list.filter((u) => u.collegeId === collegeId);
    }
    if (branch && branch !== 'all') {
      list = list.filter((u) => u.branch === branch);
    }
    if (year && year !== 'all') {
      list = list.filter((u) => String(u.year) === String(year));
    }
    list.sort((a, b) => b.elo - a.elo);
    return list.map((u, idx) => ({
      rank: idx + 1,
      id: u.id,
      name: u.name,
      username: u.username,
      branch: u.branch,
      year: u.year,
      elo: u.elo,
      peakElo: u.peakElo,
      gamesPlayed: u.gamesPlayed,
      wins: u.wins,
      losses: u.losses,
      draws: u.draws,
      winStreak: u.winStreak,
      bestStreak: u.bestStreak,
      tags: u.tags,
      collegeId: u.collegeId,
    }));
  },

  saveCompletedGame(gameData) {
    games.unshift(gameData);
  },

  getUserGames(userId) {
    return games
      .filter((g) => g.whiteId === userId || g.blackId === userId)
      .slice(0, 20)
      .map((g) => {
        const white = this.getUserById(g.whiteId);
        const black = this.getUserById(g.blackId);
        return {
          ...g,
          whiteName: white?.name || 'Guest',
          whiteUsername: white?.username || 'guest',
          blackName: black?.name || 'Guest',
          blackUsername: black?.username || 'guest',
        };
      });
  },

  getRecentGames() {
    return games.slice(0, 15).map((g) => {
      const white = this.getUserById(g.whiteId);
      const black = this.getUserById(g.blackId);
      return {
        ...g,
        whiteName: white?.name || 'Guest',
        whiteUsername: white?.username || 'guest',
        blackName: black?.name || 'Guest',
        blackUsername: black?.username || 'guest',
      };
    });
  },

  getTournaments() {
    return tournaments.map((t) => ({
      ...t,
      standings: [...t.participants]
        .sort((a, b) => b.score - a.score)
        .map((p, idx) => {
          const u = this.getUserById(p.userId);
          return {
            rank: idx + 1,
            userId: p.userId,
            username: u?.username || 'Player',
            name: u?.name || 'Player',
            branch: u?.branch || 'CSE',
            year: u?.year || 1,
            elo: u?.elo || 500,
            tags: u?.tags || [],
            score: p.score,
            gamesPlayed: p.gamesPlayed,
            winStreak: p.winStreak,
          };
        }),
    }));
  },

  getTournamentById(id) {
    return tournaments.find((t) => t.id === id);
  },

  joinTournament(tournamentId, userId) {
    const t = tournaments.find((item) => item.id === tournamentId);
    if (!t) return null;
    if (!t.participants.some((p) => p.userId === userId)) {
      t.participants.push({ userId, score: 0, gamesPlayed: 0, winStreak: 0 });
    }
    return t;
  },

  leaveTournament(tournamentId, userId) {
    const t = tournaments.find((item) => item.id === tournamentId);
    if (!t) return null;
    t.participants = t.participants.filter((p) => p.userId !== userId);
    return t;
  },

  createTournament({ title, description, timeControl = '3+2', durationMinutes = 60, format = 'arena', collegeId = 'hbtu-kanpur' }) {
    const nowMs = Date.now();
    const t = {
      id: `t-${nowMs}`,
      title,
      description: description || `${timeControl} ${format === 'swiss' ? 'Swiss' : 'Arena'} Tournament`,
      timeControl,
      format,
      status: 'active',
      startsAt: new Date(nowMs).toISOString(),
      endsAt: new Date(nowMs + Number(durationMinutes) * 60 * 1000).toISOString(),
      winnerId: null,
      collegeId,
      participants: [],
    };
    tournaments.unshift(t);
    return t;
  },

  awardBadge(userId, badge) {
    const u = this.getUserById(userId);
    if (!u) return null;
    if (!u.tags.includes(badge)) {
      u.tags.push(badge);
    }
    return u;
  },

  updateUserProgress(userId, { puzzleRating, puzzleStreak, learningRating, completedLessons }) {
    const u = this.getUserById(userId);
    if (!u) return null;
    if (typeof puzzleRating === 'number') u.puzzleRating = puzzleRating;
    if (typeof puzzleStreak === 'number') u.puzzleStreak = puzzleStreak;
    if (typeof learningRating === 'number') u.learningRating = learningRating;
    if (Array.isArray(completedLessons)) u.completedLessons = completedLessons;
    return u;
  },

  recordTournamentResult(tournamentId, whiteId, blackId, result) {
    const t = tournaments.find((item) => item.id === tournamentId);
    if (!t) return;
    const wp = t.participants.find((p) => p.userId === whiteId);
    const bp = t.participants.find((p) => p.userId === blackId);

    if (wp) {
      wp.gamesPlayed += 1;
      if (result === '1-0') {
        wp.winStreak += 1;
        wp.score += wp.winStreak >= 2 ? 4 : 2; // Arena streak bonus!
      } else if (result === '1/2-1/2') {
        wp.winStreak = 0;
        wp.score += 1;
      } else {
        wp.winStreak = 0;
      }
    }
    if (bp) {
      bp.gamesPlayed += 1;
      if (result === '0-1') {
        bp.winStreak += 1;
        bp.score += bp.winStreak >= 2 ? 4 : 2;
      } else if (result === '1/2-1/2') {
        bp.winStreak = 0;
        bp.score += 1;
      } else {
        bp.winStreak = 0;
      }
    }
  },

  finalizeExpiredTournaments() {
    const nowMs = Date.now();
    for (const t of tournaments) {
      if (t.status === 'active' && new Date(t.endsAt).getTime() <= nowMs) {
        t.status = 'completed';
        if (t.participants.length > 0) {
          const sorted = [...t.participants].sort((a, b) => b.score - a.score);
          const winner = this.getUserById(sorted[0].userId);
          if (winner) {
            t.winnerId = winner.id;
            if (!winner.tags.includes(DYNAMIC_TAGS.COLLEGE_WINNER)) {
              winner.tags.push(DYNAMIC_TAGS.COLLEGE_WINNER);
            }
          }
        }
      }
    }
  },

  recomputeAllTags() {
    recomputeCampusTags(users);
  },
};
