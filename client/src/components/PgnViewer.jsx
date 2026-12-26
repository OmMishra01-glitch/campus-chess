import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Sparkles, RotateCcw } from 'lucide-react';
import { evaluateFen, getMoveQualityBadge } from '../utils/chessEval';
import { getSavedBoardTheme } from '../utils/boardThemes';
import { detectOpening } from '../utils/openings';

export default function PgnViewer({ pgn, title }) {
  const [analyzeOn, setAnalyzeOn] = useState(true);
  const [retryFen, setRetryFen] = useState(null);
  const boardTheme = getSavedBoardTheme();

  const { fens, moves, evals } = useMemo(() => {
    const c = new Chess();
    try {
      c.loadPgn(pgn || '');
    } catch {
      return { fens: [new Chess().fen()], moves: [], evals: [0] };
    }
    const history = c.history();
    const replay = new Chess();
    const positions = [replay.fen()];
    const scores = [0];
    for (const m of history) {
      replay.move(m);
      const f = replay.fen();
      positions.push(f);
      scores.push(evaluateFen(f));
    }
    return { fens: positions, moves: history, evals: scores };
  }, [pgn]);

  const openingName = useMemo(() => detectOpening(moves), [moves]);
  const [step, setStep] = useState(0);
  const currentEval = evals[step] ?? 0;
  const whitePct = Math.min(95, Math.max(5, 50 + currentEval * 6));

  const moveBadge = useMemo(() => {
    if (step === 0) return null;
    const prev = evals[step - 1] ?? 0;
    const curr = evals[step] ?? 0;
    const isWhiteMove = step % 2 === 1;
    const loss = isWhiteMove ? Math.max(0, prev - curr) : Math.max(0, curr - prev);
    return getMoveQualityBadge(loss);
  }, [step, evals]);

  const handleRetryDrop = (source, target) => {
    if (!retryFen) return false;
    const c = new Chess(retryFen);
    try {
      const m = c.move({ from: source, to: target, promotion: 'q' });
      if (!m) return false;
      setRetryFen(c.fen());
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="glass rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          {title && <h3 className="text-sm font-semibold text-white truncate">{title}</h3>}
          {openingName && <div className="text-[11px] text-emerald-400">{openingName}</div>}
        </div>
        <button
          onClick={() => setAnalyzeOn((a) => !a)}
          className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 border ${
            analyzeOn
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-surface-800 text-zinc-400 border-white/10'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Analyze
        </button>
      </div>

      <div className="flex items-stretch justify-center gap-3">
        {analyzeOn && (
          <div className="w-5 rounded-lg overflow-hidden bg-zinc-900 border border-white/10 flex flex-col justify-end relative">
            <div
              className="bg-zinc-100 transition-all duration-300"
              style={{ height: `${whitePct}%` }}
            />
            <span className="absolute inset-x-0 top-1 text-[9px] font-mono text-center text-zinc-400">
              {currentEval > 0 ? `+${currentEval}` : currentEval}
            </span>
          </div>
        )}

        <div className="max-w-[340px] w-full rounded-xl overflow-hidden border border-white/10 touch-none">
          <Chessboard
            position={retryFen || fens[step]}
            arePiecesDraggable={Boolean(retryFen)}
            onPieceDrop={handleRetryDrop}
            customDarkSquareStyle={{ backgroundColor: boardTheme.dark }}
            customLightSquareStyle={{ backgroundColor: boardTheme.light }}
          />
        </div>
      </div>

      {analyzeOn && moveBadge && !retryFen && (
        <div className="flex items-center justify-between px-2">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${moveBadge.color}`}>
            {moves[step - 1]} • {moveBadge.label}
          </span>
          <button
            onClick={() => setRetryFen(fens[Math.max(0, step - 1)])}
            className="text-xs text-amber-300 hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Retry from Mistake
          </button>
        </div>
      )}

      {retryFen && (
        <div className="flex items-center justify-between px-2 text-xs text-amber-300">
          <span>Practice mode active</span>
          <button onClick={() => setRetryFen(null)} className="underline">
            Exit Retry
          </button>
        </div>
      )}

      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => {
            setRetryFen(null);
            setStep(0);
          }}
          disabled={step === 0}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setRetryFen(null);
            setStep((s) => Math.max(0, s - 1));
          }}
          disabled={step === 0}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-mono text-zinc-400 px-3">
          Move {step} / {moves.length}
        </span>
        <button
          onClick={() => {
            setRetryFen(null);
            setStep((s) => Math.min(moves.length, s + 1));
          }}
          disabled={step === moves.length}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setRetryFen(null);
            setStep(moves.length);
          }}
          disabled={step === moves.length}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
