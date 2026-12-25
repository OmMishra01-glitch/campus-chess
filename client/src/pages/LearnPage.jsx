import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { BookOpen, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { useAuth } from '../context/AuthContext';
import PgnViewer from '../components/PgnViewer';

export default function LearnPage() {
  const { API_URL } = useAuth();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const lesson = LESSONS[selectedIdx];
  const [fen, setFen] = useState(lesson.fen);
  const [status, setStatus] = useState('idle'); // idle, solved, wrong
  const [recentGames, setRecentGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    setFen(lesson.fen);
    setStatus('idle');
  }, [lesson]);

  useEffect(() => {
    fetch(`${API_URL}/api/games/recent`)
      .then((r) => r.json())
      .then((d) => {
        setRecentGames(d.games || []);
        if (d.games?.length > 0) setSelectedGame(d.games[0]);
      })
      .catch(() => {});
  }, [API_URL]);

  const handleDrop = (source, target) => {
    if (status === 'solved') return false;
    const c = new Chess(fen);
    try {
      const move = c.move({ from: source, to: target, promotion: 'q' });
      if (!move) return false;
      if (source === lesson.solution.from && target === lesson.solution.to) {
        setFen(c.fen());
        setStatus('solved');
        return true;
      } else {
        setStatus('wrong');
        return false;
      }
    } catch {
      return false;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Interactive Learning Hub</h1>
          <p className="text-xs text-zinc-400">Master tactical motifs and review campus games move-by-move</p>
        </div>
      </div>

      {/* Tactical Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {LESSONS.map((l, idx) => (
            <button
              key={l.id}
              onClick={() => setSelectedIdx(idx)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedIdx === idx
                  ? 'glass border-purple-500/50 bg-purple-500/10'
                  : 'glass glass-hover border-white/10'
              }`}
            >
              <div className="text-[11px] font-mono text-purple-300">{l.category}</div>
              <div className="text-sm font-semibold text-white mt-0.5">{l.title}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 glass rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-xl overflow-hidden border border-white/10">
            <Chessboard position={fen} onPieceDrop={handleDrop} />
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono text-purple-400">{lesson.category}</span>
              <h2 className="text-xl font-bold text-white mt-1">{lesson.title}</h2>
            </div>

            {status === 'idle' && (
              <div className="p-3.5 rounded-xl bg-surface-950/70 border border-white/10 text-xs text-zinc-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                Find the best move on the board! Drag a piece to solve.
              </div>
            )}

            {status === 'wrong' && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                Not quite! Look for forcing checks, captures, or attacks on undefended squares.
              </div>
            )}

            {status === 'solved' && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Correct!
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed">{lesson.explanation}</p>
              </div>
            )}

            <button
              onClick={() => {
                setFen(lesson.fen);
                setStatus('idle');
              }}
              className="px-4 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Position
            </button>
          </div>
        </div>
      </div>

      {/* Post-Game PGN Replay */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Post-Game PGN Replay</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2">
            {recentGames.map((g) => (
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
    </div>
  );
}
