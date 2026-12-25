import { useEffect, useState } from 'react';
import { User, Award, Flame } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PlayerBadges from '../components/PlayerBadges';
import PgnViewer from '../components/PgnViewer';

export default function ProfilePage() {
  const { user, API_URL } = useAuth();
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetch(`${API_URL}/api/users/${user.username}`)
      .then((r) => r.json())
      .then((d) => {
        setGames(d.games || []);
        if (d.games?.length > 0) setSelectedGame(d.games[0]);
      })
      .catch(() => {});
  }, [user, API_URL]);

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-zinc-400">
        Please sign in to view your campus profile.
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="glass rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <User className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-sm text-zinc-400">
              @{user.username} • {user.branch} • Year {user.year}
            </p>
            <div className="mt-2">
              <PlayerBadges elo={user.elo} tags={user.tags} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded-xl bg-surface-950/70 border border-white/10">
            <div className="text-xs text-zinc-400">Elo</div>
            <div className="text-xl font-mono font-bold text-emerald-400">{user.elo}</div>
          </div>
          <div className="p-3 rounded-xl bg-surface-950/70 border border-white/10">
            <div className="text-xs text-zinc-400 flex items-center justify-center gap-1">
              <Award className="w-3 h-3 text-amber-400" /> Peak
            </div>
            <div className="text-xl font-mono font-bold text-white">{user.peakElo}</div>
          </div>
          <div className="p-3 rounded-xl bg-surface-950/70 border border-white/10">
            <div className="text-xs text-zinc-400 flex items-center justify-center gap-1">
              <Flame className="w-3 h-3 text-rose-400" /> Streak
            </div>
            <div className="text-xl font-mono font-bold text-white">{user.bestStreak}</div>
          </div>
        </div>
      </div>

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
            <p className="text-sm text-zinc-500">No completed games yet. Play a match to see your history!</p>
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
    </div>
  );
}
