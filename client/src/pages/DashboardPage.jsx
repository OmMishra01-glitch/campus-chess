import { useEffect, useState } from 'react';
import {
  Crown,
  BookOpen,
  Puzzle,
  Swords,
  Zap,
  Flame,
  Clock,
  Link2,
  ArrowRight,
  BarChart3,
  History,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { LESSONS } from '../data/lessons';
import PlayerBadges from '../components/PlayerBadges';

export default function DashboardPage({ onNavigate, onOpenAuth, onMatchStarted }) {
  const { user, API_URL } = useAuth();
  const { socket } = useSocket();
  const [leaderboard, setLeaderboard] = useState([]);
  const [recentGames, setRecentGames] = useState([]);

  const masteredCount = (() => {
    if (user?.completedLessons?.length) return user.completedLessons.length;
    try {
      return JSON.parse(localStorage.getItem('cc_mastered') || '[]').length;
    } catch {
      return 0;
    }
  })();

  const learningRating = user?.learningRating ?? 500 + masteredCount * 25;
  const puzzleRating = user?.puzzleRating ?? Number(localStorage.getItem('cc_puzzle_elo') || 500);
  const journeyPct = Math.min(100, Math.round((masteredCount / LESSONS.length) * 100));

  useEffect(() => {
    fetch(`${API_URL}/api/leaderboard?collegeId=hbtu-kanpur`)
      .then((r) => r.json())
      .then((d) => setLeaderboard((d.leaderboard || []).slice(0, 5)))
      .catch(() => {});

    fetch(`${API_URL}/api/games/recent`)
      .then((r) => r.json())
      .then((d) => setRecentGames((d.games || []).slice(0, 4)))
      .catch(() => {});
  }, [API_URL]);

  const handleQuickAction = (tc) => {
    if (!user) return onOpenAuth();
    if (!socket) return onNavigate('play');
    socket.emit('quick_match', { user, timeControl: tc });
    onNavigate('play');
  };

  const handleCreateChallenge = () => {
    if (!user) return onOpenAuth();
    if (!socket) return onNavigate('play');
    socket.once('room_joined', (room) => onMatchStarted(room));
    socket.emit('create_room', { user, timeControl: '3+2' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Top Stats Strip: 3 Separate Ratings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-emerald-400" /> Campus Elo
            </div>
            <div className="text-3xl font-mono font-extrabold text-white mt-1">
              {user ? user.elo : 500}
            </div>
            <div className="mt-2">
              <PlayerBadges elo={user?.elo || 500} tags={user?.tags || []} />
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-purple-400" /> Learning Rating
            </div>
            <div className="text-3xl font-mono font-extrabold text-purple-300 mt-1">
              {learningRating}
            </div>
            <div className="text-xs text-zinc-400 mt-2">
              {masteredCount} / {LESSONS.length} Lessons Mastered
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400 flex items-center gap-1.5">
              <Puzzle className="w-3.5 h-3.5 text-amber-400" /> Puzzle Rating
            </div>
            <div className="text-3xl font-mono font-extrabold text-amber-300 mt-1">
              {puzzleRating}
            </div>
            <div className="text-xs text-zinc-400 mt-2">Tactical Mastery</div>
          </div>
        </div>
      </div>

      {/* Quick Play + Daily Puzzle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Swords className="w-5 h-5 text-emerald-400" /> Quick Play
            </h2>
            <span className="text-xs text-zinc-400">HBTU Kanpur Live</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => handleQuickAction('1+0')}
              className="p-3.5 rounded-xl bg-surface-950/70 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/40 text-center transition-all"
            >
              <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <div className="font-mono font-bold text-white">1+0</div>
              <div className="text-[11px] text-zinc-400">Bullet</div>
            </button>
            <button
              onClick={() => handleQuickAction('3+2')}
              className="p-3.5 rounded-xl bg-surface-950/70 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/40 text-center transition-all"
            >
              <Flame className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <div className="font-mono font-bold text-white">3+2</div>
              <div className="text-[11px] text-zinc-400">Blitz</div>
            </button>
            <button
              onClick={() => handleQuickAction('10+0')}
              className="p-3.5 rounded-xl bg-surface-950/70 hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-500/40 text-center transition-all"
            >
              <Clock className="w-4 h-4 text-blue-400 mx-auto mb-1" />
              <div className="font-mono font-bold text-white">10+0</div>
              <div className="text-[11px] text-zinc-400">Rapid</div>
            </button>
            <button
              onClick={handleCreateChallenge}
              className="p-3.5 rounded-xl bg-surface-950/70 hover:bg-blue-500/15 border border-white/10 hover:border-blue-500/40 text-center transition-all"
            >
              <Link2 className="w-4 h-4 text-blue-400 mx-auto mb-1" />
              <div className="font-semibold text-xs text-white mt-0.5">Challenge</div>
              <div className="text-[11px] text-zinc-400">Invite Link</div>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 glass rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Daily Puzzle
            </span>
            <h2 className="text-lg font-bold text-white mt-2">The Royal Knight Fork</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Spot the forcing move that targets f7 and wins material.
            </p>
          </div>
          <button
            onClick={() => onNavigate('puzzles')}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            Solve Today’s Puzzle <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Learning Journey Progress */}
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Learning Journey</h2>
            <p className="text-xs text-zinc-400">Basics → Intermediate → High → Legend</p>
          </div>
          <button
            onClick={() => onNavigate('learn')}
            className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs font-semibold flex items-center gap-1.5 w-fit"
          >
            Continue Learning <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="w-full h-2.5 rounded-full bg-surface-950 overflow-hidden border border-white/5">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-purple-500 to-amber-400 transition-all duration-300"
            style={{ width: `${journeyPct}%` }}
          />
        </div>
        <div className="grid grid-cols-4 text-[11px] font-mono text-zinc-400">
          <span className="text-emerald-400">Basics</span>
          <span className="text-center">Intermediate</span>
          <span className="text-center">High</span>
          <span className="text-right">Legend</span>
        </div>
      </div>

      {/* Recent Games & Campus Leaderboard Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-zinc-400" /> Recent Campus Games
            </h3>
            <button onClick={() => onNavigate('learn')} className="text-xs text-emerald-400 hover:underline">
              Replay PGN
            </button>
          </div>
          <div className="space-y-2">
            {recentGames.map((g) => (
              <div
                key={g.id}
                className="p-3 rounded-xl bg-surface-950/60 border border-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold text-white">{g.whiteName}</span>{' '}
                  <span className="text-zinc-500">vs</span>{' '}
                  <span className="font-semibold text-white">{g.blackName}</span>
                  <div className="text-zinc-500 mt-0.5">{g.timeControl} • {g.resultReason}</div>
                </div>
                <span className="font-mono font-bold text-emerald-400">{g.result}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" /> HBTU Top 5
            </h3>
            <button onClick={() => onNavigate('leaderboard')} className="text-xs text-emerald-400 hover:underline">
              Full Leaderboard
            </button>
          </div>
          <div className="space-y-2">
            {leaderboard.map((p) => (
              <div
                key={p.id}
                className="p-3 rounded-xl bg-surface-950/60 border border-white/5 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-zinc-500">#{p.rank}</span>
                  <div>
                    <div className="font-semibold text-white">{p.name}</div>
                    <div className="text-zinc-500">{p.branch} • Y{p.year}</div>
                  </div>
                </div>
                <span className="font-mono font-bold text-emerald-400">{p.elo}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
