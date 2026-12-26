import { useEffect, useState } from 'react';
import { Trophy, Clock, Flame, Swords, Loader2, Plus, Users, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import PlayerBadges from '../components/PlayerBadges';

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
  const [showHostModal, setShowHostModal] = useState(false);

  // Host form state
  const [title, setTitle] = useState('');
  const [timeControl, setTimeControl] = useState('3+2');
  const [format, setFormat] = useState('arena');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const loadTournaments = () => {
    fetch(`${API_URL}/api/tournaments`)
      .then((r) => r.json())
      .then((d) => setTournaments(d.tournaments || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadTournaments();
    const id = setInterval(loadTournaments, 15000);
    return () => clearInterval(id);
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

  const handleJoin = async (t) => {
    if (!user) return onOpenAuth();
    await fetch(`${API_URL}/api/tournaments/${t.id}/join`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadTournaments();
  };

  const handleLeave = async (t) => {
    if (!user) return;
    if (queuingId === t.id && socket) {
      socket.emit('cancel_queue', { userId: user.id });
      setQueuingId(null);
    }
    await fetch(`${API_URL}/api/tournaments/${t.id}/leave`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadTournaments();
  };

  const handleFindMatch = (t) => {
    if (!user) return onOpenAuth();
    if (socket && t.status === 'active') {
      setQueuingId(t.id);
      socket.emit('tournament_queue', { tournamentId: t.id, user });
    }
  };

  const handleCreateTournament = async (e) => {
    e.preventDefault();
    if (!user) return onOpenAuth();
    setCreating(true);
    try {
      const res = await fetch(`${API_URL}/api/tournaments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, timeControl, durationMinutes, format }),
      });
      if (res.ok) {
        setShowHostModal(false);
        setTitle('');
        setDescription('');
        loadTournaments();
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Campus Arena Tournaments</h1>
            <p className="text-xs text-zinc-400">
              +2 Win, +1 Draw, +0 Loss • 2+ Win Streak gives +4! #1 earns College Winner.
            </p>
          </div>
        </div>

        <button
          onClick={() => (user ? setShowHostModal(true) : onOpenAuth())}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-colors shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          Host Tournament
        </button>
      </div>

      <div className="space-y-6">
        {tournaments.map((t) => {
          const isJoined = user && t.standings.some((s) => s.userId === user.id);
          return (
            <div key={t.id} className="glass rounded-2xl p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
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
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-surface-950 border border-white/10 text-zinc-300">
                      {t.timeControl} Arena
                    </span>
                    <span className="text-xs text-zinc-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {t.standings.length} players
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white mt-2">{t.title}</h2>
                  <p className="text-xs text-zinc-400 mt-0.5">{t.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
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

                  {t.status !== 'completed' && (
                    isJoined ? (
                      <>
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
                              onClick={() => handleFindMatch(t)}
                              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm flex items-center gap-2 transition-colors"
                            >
                              <Swords className="w-4 h-4" />
                              Find Match
                            </button>
                          )
                        )}
                        <button
                          onClick={() => handleLeave(t)}
                          className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-sm font-medium flex items-center gap-1.5"
                        >
                          <LogOut className="w-4 h-4" />
                          Leave
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleJoin(t)}
                        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors"
                      >
                        Join Arena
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
                      <th className="py-2 px-3">Branch / Year</th>
                      <th className="py-2 px-3">Elo</th>
                      <th className="py-2 px-3">Badges</th>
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
                        <td className="py-2.5 px-3 text-xs text-zinc-300">
                          {s.branch} • Y{s.year}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-zinc-300">{s.elo}</td>
                        <td className="py-2.5 px-3">
                          <PlayerBadges elo={s.elo} tags={s.tags} />
                        </td>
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
                    {t.standings.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-xs text-zinc-500">
                          No players joined yet. Be the first to enter!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Host Tournament Modal */}
      {showHostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="glass w-full max-w-md rounded-2xl p-6 relative shadow-2xl">
            <button
              onClick={() => setShowHostModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">Host Campus Arena</h2>
            <form onSubmit={handleCreateTournament} className="space-y-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Tournament Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CSE vs IT Hostel Showdown"
                  className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Format</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:outline-none"
                  >
                    <option value="arena">Arena</option>
                    <option value="swiss">Swiss</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Time Control</label>
                  <select
                    value={timeControl}
                    onChange={(e) => setTimeControl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:outline-none"
                  >
                    <option value="1+0">1+0 Bullet</option>
                    <option value="3+2">3+2 Blitz</option>
                    <option value="10+0">10+0 Rapid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Duration (mins)</label>
                  <input
                    type="number"
                    min="5"
                    max="180"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Open to all HBTU students"
                  className="w-full px-3 py-2 rounded-xl bg-surface-950 border border-white/10 text-sm text-white focus:outline-none"
                />
              </div>
              <button
                disabled={creating}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm transition-colors"
              >
                {creating ? 'Creating...' : 'Launch Arena'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
