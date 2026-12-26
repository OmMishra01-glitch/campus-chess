import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import {
  Puzzle,
  Flame,
  Lightbulb,
  Eye,
  ArrowRight,
  CheckCircle2,
  XCircle,
  FlipVertical2,
} from 'lucide-react';
import { PUZZLES, LEARNING_TIERS } from '../data/lessons';
import { useAuth } from '../context/AuthContext';
import { getSavedBoardTheme } from '../utils/boardThemes';
import { playChessSound } from '../utils/chessSounds';

export default function PuzzlesPage() {
  const { user, token, API_URL } = useAuth();
  const [tierFilter, setTierFilter] = useState('All');
  const blunderVault = (() => {
    try {
      return JSON.parse(localStorage.getItem('cc_blunder_vault') || '[]');
    } catch {
      return [];
    }
  })();
  const filtered =
    tierFilter === 'Blunder Vault'
      ? blunderVault
      : tierFilter === 'All'
      ? PUZZLES
      : PUZZLES.filter((p) => p.tier === tierFilter);
  const [idx, setIdx] = useState(0);
  const puzzle = filtered[idx % Math.max(1, filtered.length)] || PUZZLES[0];

  const [fen, setFen] = useState(puzzle.fen);
  const [status, setStatus] = useState('idle'); // idle, solved, wrong, revealed
  const [showHint, setShowHint] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [puzzleElo, setPuzzleElo] = useState(() => Number(localStorage.getItem('cc_puzzle_elo') || 500));
  const [streak, setStreak] = useState(() => Number(localStorage.getItem('cc_puzzle_streak') || 0));

  const boardTheme = getSavedBoardTheme();
  const soundEnabled = localStorage.getItem('cc_sound') !== 'false';

  useEffect(() => {
    setFen(puzzle.fen);
    setStatus('idle');
    setShowHint(false);
  }, [puzzle]);

  const updateRating = (won) => {
    const expected = 1 / (1 + Math.pow(10, (puzzle.rating - puzzleElo) / 400));
    const delta = Math.round(32 * ((won ? 1 : 0) - expected));
    const nextElo = Math.max(100, puzzleElo + delta);
    const nextStreak = won ? streak + 1 : 0;

    setPuzzleElo(nextElo);
    setStreak(nextStreak);
    localStorage.setItem('cc_puzzle_elo', String(nextElo));
    localStorage.setItem('cc_puzzle_streak', String(nextStreak));

    if (user && token) {
      fetch(`${API_URL}/api/users/progress`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ puzzleRating: nextElo, puzzleStreak: nextStreak }),
      }).catch(() => {});
    }
  };

  const handleDrop = (source, target) => {
    if (status === 'solved' || status === 'revealed') return false;
    const c = new Chess(fen);
    try {
      const move = c.move({ from: source, to: target, promotion: 'q' });
      if (!move) return false;

      if (source === puzzle.solution.from && target === puzzle.solution.to) {
        setFen(c.fen());
        setStatus('solved');
        playChessSound('capture', soundEnabled);
        updateRating(true);
        return true;
      } else {
        setStatus('wrong');
        playChessSound('check', soundEnabled);
        updateRating(false);
        return false;
      }
    } catch {
      return false;
    }
  };

  const handleShowSolution = () => {
    const c = new Chess(puzzle.fen);
    c.move({ from: puzzle.solution.from, to: puzzle.solution.to, promotion: 'q' });
    setFen(c.fen());
    setStatus('revealed');
    setStreak(0);
    localStorage.setItem('cc_puzzle_streak', '0');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Puzzle className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Tactical Puzzles</h1>
            <p className="text-xs text-zinc-400">Sharpen your calculation and climb your Puzzle Rating</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass rounded-xl px-4 py-2 text-center">
            <div className="text-[11px] text-zinc-400">Puzzle Elo</div>
            <div className="font-mono font-bold text-amber-300 text-lg">{puzzleElo}</div>
          </div>
          <div className="glass rounded-xl px-4 py-2 text-center">
            <div className="text-[11px] text-zinc-400 flex items-center gap-1 justify-center">
              <Flame className="w-3 h-3 text-rose-400" /> Streak
            </div>
            <div className="font-mono font-bold text-white text-lg">{streak}</div>
          </div>
        </div>
      </div>

      {/* Tier Filter */}
      <div className="flex flex-wrap gap-2 bg-surface-900/70 p-1 rounded-xl border border-white/10 w-fit">
        {['All', ...LEARNING_TIERS, 'Blunder Vault'].map((t) => (
          <button
            key={t}
            onClick={() => {
              setTierFilter(t);
              setIdx(0);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              tierFilter === t
                ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="rounded-xl overflow-hidden border border-white/10 touch-none">
          <Chessboard
            position={fen}
            onPieceDrop={handleDrop}
            boardOrientation={flipped ? 'black' : 'white'}
            animationDuration={150}
            customDarkSquareStyle={{ backgroundColor: boardTheme.dark }}
            customLightSquareStyle={{ backgroundColor: boardTheme.light }}
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              {puzzle.tier} • {puzzle.theme}
            </span>
            <span className="text-xs font-mono text-zinc-400">Target: {puzzle.rating}</span>
          </div>

          <h2 className="text-xl font-bold text-white">Find the Best Move</h2>

          {status === 'solved' && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Puzzle Solved! Rating updated.
            </div>
          )}

          {status === 'wrong' && (
            <div className="p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm font-semibold flex items-center gap-2">
              <XCircle className="w-5 h-5" />
              Incorrect move. Try again or use a hint!
            </div>
          )}

          {status === 'revealed' && (
            <div className="p-4 rounded-xl bg-surface-950/70 border border-white/10 text-zinc-300 text-xs">
              Solution shown: <span className="font-mono text-amber-300">{puzzle.solution.from} → {puzzle.solution.to}</span>
            </div>
          )}

          {showHint && status !== 'solved' && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              <strong>Hint:</strong> {puzzle.hint}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={() => setFlipped((f) => !f)}
              className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
            >
              <FlipVertical2 className="w-3.5 h-3.5 text-emerald-400" />
              Flip
            </button>
            <button
              onClick={() => setShowHint((h) => !h)}
              className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-amber-300 flex items-center gap-1.5"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Hint
            </button>
            <button
              onClick={handleShowSolution}
              className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              Solution
            </button>
            <button
              onClick={() => setIdx((i) => i + 1)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 ml-auto"
            >
              Next Puzzle
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
