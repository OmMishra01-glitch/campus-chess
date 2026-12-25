import { useEffect, useState } from 'react';
import { Trophy, Clock, Flame, Swords, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

function Countdown({ targetIso }) {
  const [text, setText] = useState('');
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      const hrs = Math.floor(mins / 60);
      if (hrs > 0) setText(`${hrs}h ${mins % 60}m`);
      else setText(`${mins}m ${secs.toString().padStart(2, '0')}s`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetIso]);
  return <span className="font-mono">{text}</span>;
}

export default function TournamentsPage({ onOpenAuth, onMatchStarted }) {
  const { user, token, API_URL } = useAuth();
  const { socket } = useSocket();
  const [tournaments, setTournaments] = useState([]);
  const [queuingId, setQueuingId] = useState(null);

  const loadTournaments = () => {
    fetch(`${API_URL}/api/tournaments`)
      .then((r) => r.json())
      .then((d) => setTournaments(d.tournaments || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadTournaments();
  }, [API_URL]);

  useEffect(() => {
    if (!socket) return;
    const onMatch = (room) => {
      setQueuingId(null);
      onMatchStarted(room);
    };
    socket.on('match_found', onMatch);
    return () => socket.off('match_found', onMatch);
  }, [socket, onMatchStarted]);

  const handleJoinAndPair = async (t) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    await fetch(`${API_URL}/api/tournaments/${t.id}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadTournaments();
    if (t.status === 'active' && socket) {
      setQueuingId(t.id);
      socket.emit('tournament_queue', { tournamentId: t.id, user });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
          <Trophy className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Campus Arena Tournaments</h1>
          <p className="text-xs text-zinc-400">Win streaks grant +4 bonus points. #1 earns the College Winner badge.</p>
        </div>
      </div>

      <div className="space-y-6">
        {tournaments.map((t) => (
          <div key={t.id} className="glass rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                      t.status === 'active'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : t.status === 'upcoming'
                        ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                        : 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30'
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">{t.timeControl}</span>
                </div>
                <h2 className="text-xl font-bold text-white mt-1.5">{t.title}</h2>
                <p className="text-xs text-zinc-400 mt-0.5">{t.description}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-3.5 py-2 rounded-xl bg-surface-950/70 border border-white/10 text-xs text-zinc-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  {t.status === 'active' ? (
                    <span>Ends in <Countdown targetIso={t.endsAt} /></span>
                  ) : t.status === 'upcoming' ? (
                    <span>Starts in <Countdown targetIso={t.startsAt} /></span>
                  ) : (
                    <span>Completed</span>
                  )}
                </div>

                {t.status === 'active' && (
                  queuingId === t.id ? (
                    <button
                      onClick={() => {
                        socket.emit('cancel_queue', { userId: user?.id });
                        setQueuingId(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-surface-800 text-zinc-200 text-sm font-semibold flex items-center gap-2"
                    >
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      Pairing...
                    </button>
                  ) : (
                    <button
                      onClick={() => handleJoinAndPair(t)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-colors"
                    >
                      <Swords className="w-4 h-4" />
                      Join & Pair
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Standings */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-400">
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Player</th>
                    <th className="py-2 px-3">Elo</th>
                    <th className="py-2 px-3">Games</th>
                    <th className="py-2 px-3">Streak</th>
                    <th className="py-2 px-3 text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {t.standings.map((s) => (
                    <tr key={s.userId} className="hover:bg-white/5">
                      <td className="py-2.5 px-3 font-mono text-zinc-400">{s.rank}</td>
                      <td className="py-2.5 px-3 font-medium text-white">
                        {s.name} <span className="text-xs text-zinc-500">@{s.username}</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-zinc-300">{s.elo}</td>
                      <td className="py-2.5 px-3 font-mono text-zinc-400">{s.gamesPlayed}</td>
                      <td className="py-2.5 px-3">
                        {s.winStreak >= 2 && (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-semibold">
                            <Flame className="w-3.5 h-3.5" /> {s.winStreak}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400">{s.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
