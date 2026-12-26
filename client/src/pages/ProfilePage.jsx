import { useEffect, useState } from 'react';
import { User, Award, Flame, Download, BookOpen, Puzzle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { downloadWinnerCertificate } from '../utils/certificate';
import PlayerBadges from '../components/PlayerBadges';
import PgnViewer from '../components/PgnViewer';

export default function ProfilePage({ targetUsername }) {
  const { user, API_URL } = useAuth();
  const usernameToLoad = targetUsername || user?.username;

  const [profile, setProfile] = useState(null);
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    if (!usernameToLoad) return;
    fetch(`${API_URL}/api/users/${usernameToLoad}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setProfile(d.user);
        setGames(d.games || []);
        if (d.games?.length > 0) setSelectedGame(d.games[0]);
      })
      .catch(() => setProfile(null));
  }, [usernameToLoad, API_URL]);

  if (!usernameToLoad) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-zinc-400">
        Please sign in to view your campus profile.
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-zinc-400">
        Loading player profile...
      </div>
    );
  }

  const total = Math.max(1, profile.wins + profile.losses + profile.draws);
  const winPct = Math.round((profile.wins / total) * 100);
  const drawPct = Math.round((profile.draws / total) * 100);
  const lossPct = Math.max(0, 100 - winPct - drawPct);

  // Lightweight SVG Elo History points
  const eloPoints = [500, Math.round((500 + profile.elo) / 2), profile.peakElo, profile.elo];
  const minElo = Math.min(...eloPoints) - 50;
  const maxElo = Math.max(...eloPoints) + 50;
  const svgPoints = eloPoints
    .map((val, i) => {
      const x = (i / (eloPoints.length - 1)) * 280 + 10;
      const y = 70 - ((val - minElo) / Math.max(1, maxElo - minElo)) * 55;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Header Card */}
      <div className="glass rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <User className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{profile.name}</h1>
            <p className="text-sm text-zinc-400">
              @{profile.username} • {profile.branch} • Year {profile.year}
            </p>
            <div className="mt-2">
              <PlayerBadges elo={profile.elo} tags={profile.tags} />
            </div>
          </div>
        </div>

        <button
          onClick={() =>
            downloadWinnerCertificate({
              name: profile.name,
              username: profile.username,
              branch: profile.branch,
              title: profile.tags?.[0] || 'HBTU Campus Chess Player',
            })
          }
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs flex items-center gap-2 w-fit"
        >
          <Download className="w-4 h-4" />
          Download Certificate
        </button>
      </div>

      {/* Top Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-4">
          <div className="text-xs text-zinc-400">Campus Elo</div>
          <div className="text-2xl font-mono font-bold text-emerald-400">{profile.elo}</div>
        </div>
        <div className="glass rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-purple-400" /> Learning
          </div>
          <div className="text-2xl font-mono font-bold text-purple-300">{profile.learningRating ?? 500}</div>
        </div>
        <div className="glass rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1">
            <Puzzle className="w-3.5 h-3.5 text-amber-400" /> Puzzle Elo
          </div>
          <div className="text-2xl font-mono font-bold text-amber-300">{profile.puzzleRating ?? 500}</div>
        </div>
        <div className="glass rounded-xl p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-400" /> Puzzle Streak
          </div>
          <div className="text-2xl font-mono font-bold text-white">{profile.puzzleStreak ?? 0}</div>
        </div>
      </div>

      {/* Elo Chart + W/D/L + 30-Day Activity Heatmap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white">Elo Progression & Record</h3>
          <svg viewBox="0 0 300 80" className="w-full h-24 overflow-visible">
            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={svgPoints}
            />
          </svg>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-400">
              <span>W {profile.wins} ({winPct}%)</span>
              <span>D {profile.draws} ({drawPct}%)</span>
              <span>L {profile.losses} ({lossPct}%)</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden flex bg-surface-950">
              <div className="bg-emerald-500" style={{ width: `${winPct}%` }} />
              <div className="bg-zinc-500" style={{ width: `${drawPct}%` }} />
              <div className="bg-rose-500" style={{ width: `${lossPct}%` }} />
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">30-Day Activity</h3>
            <span className="text-xs text-zinc-400">{profile.gamesPlayed} games</span>
          </div>
          <div className="grid grid-cols-10 gap-1.5">
            {Array.from({ length: 30 }).map((_, i) => {
              const active = i >= 30 - Math.min(30, profile.gamesPlayed);
              return (
                <div
                  key={i}
                  className={`h-5 rounded-sm border border-white/5 ${
                    active ? 'bg-emerald-500/60' : 'bg-surface-950/70'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Games + PGN Replay */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5">
          <h2 className="text-lg font-bold text-white">Recent Games</h2>
          {games.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGame(g)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                selectedGame?.id === g.id
                  ? 'glass border-emerald-500/50 bg-emerald-500/10'
                  : 'glass glass-hover'
              }`}
            >
              <div className="flex items-center justify-between text-sm font-semibold text-white">
                <span>{g.whiteName} vs {g.blackName}</span>
                <span className="font-mono text-xs text-emerald-400">{g.result}</span>
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                {g.timeControl} • {g.resultReason}
              </div>
            </button>
          ))}
          {games.length === 0 && (
            <p className="text-sm text-zinc-500">No completed games yet.</p>
          )}
        </div>

        <div className="lg:col-span-7">
          {selectedGame && (
            <PgnViewer
              pgn={selectedGame.pgn}
              title={`${selectedGame.whiteName} vs ${selectedGame.blackName} (${selectedGame.result})`}
            />
          )}
        </div>
      </div>

      {/* Account Deletion / Data Control */}
      <div className="glass rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10">
        <div>
          <h3 className="text-sm font-bold text-white">Account & Data Control</h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Need to delete your account or export your data? Email{' '}
            <a href="mailto:ommishrahp2021@gmail.com" className="text-emerald-400 hover:underline">
              ommishrahp2021@gmail.com
            </a>{' '}
            from your registered campus email.
          </p>
        </div>
      </div>
    </div>
  );
}
