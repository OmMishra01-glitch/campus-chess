import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Sparkles, RotateCcw } from 'lucide-react';
import { evaluateFen, getMoveQualityBadge, computeAccuracy } from '../utils/chessEval';
import { getSavedBoardTheme } from '../utils/boardThemes';
import { detectOpening } from '../utils/openings';

export default function PgnViewer({ pgn, title }) {
  const [analyzeOn, setAnalyzeOn] = useState(true);
  const [retryFen, setRetryFen] = useState(null);
  const boardTheme = getSavedBoardTheme();

  const { fens, moves, evals, whiteAcc, blackAcc } = useMemo(() => {
    const c = new Chess();
    try {
      c.loadPgn(pgn || '');
    } catch {
      return { fens: [new Chess().fen()], moves: [], evals: [0], whiteAcc: 100, blackAcc: 100 };
    }
    const history = c.history();
    const replay = new Chess();
    const positions = [replay.fen()];
    const scores = [0];
    const blunders = [];
    const wLosses = [];
    const bLosses = [];
    for (let i = 0; i < history.length; i++) {
      const prevFen = replay.fen();
      const prevEval = scores[i];
      replay.move(history[i]);
      const f = replay.fen();
      const currEval = evaluateFen(f);
      positions.push(f);
      scores.push(currEval);

      const isWhiteMove = i % 2 === 0;
      const loss = isWhiteMove ? Math.max(0, prevEval - currEval) : Math.max(0, currEval - prevEval);
      if (isWhiteMove) wLosses.push(loss);
      else bLosses.push(loss);

      if (loss > 2.5) {
        blunders.push({
          id: `blunder-${prevFen.slice(0, 20)}-${history[i]}`,
          tier: 'Blunder Vault',
          theme: `Blunder (${history[i]})`,
          rating: 700,
          fen: prevFen,
          playedMove: history[i],
          date: new Date().toLocaleDateString(),
          solution: null,
          hint: `Avoid ${history[i]} — find a safer move!`,
        });
      }
    }
    if (blunders.length > 0) {
      try {
        const existing = JSON.parse(localStorage.getItem('cc_blunder_vault') || '[]');
        const map = new Map(existing.map((b) => [b.id, b]));
        for (const b of blunders) map.set(b.id, b);
        localStorage.setItem('cc_blunder_vault', JSON.stringify(Array.from(map.values()).slice(0, 20)));
      } catch {
        // ignore storage errors
      }
    }
    return {
      fens: positions,
      moves: history,
      evals: scores,
      whiteAcc: computeAccuracy(wLosses),
      blackAcc: computeAccuracy(bLosses),
    };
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
            areArrowsAllowed={true}
            onPieceDrop={handleRetryDrop}
            customDarkSquareStyle={{ backgroundColor: boardTheme.dark }}
            customLightSquareStyle={{ backgroundColor: boardTheme.light }}
          />
        </div>
      </div>

      {analyzeOn && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs px-2 py-1.5 rounded-xl bg-surface-950/70 border border-white/5">
            <span className="text-zinc-300">White Accuracy: <strong className="font-mono text-emerald-400">{whiteAcc}%</strong></span>
            <span className="text-zinc-300">Black Accuracy: <strong className="font-mono text-emerald-400">{blackAcc}%</strong></span>
          </div>
          {evals.length > 1 && (
            <svg viewBox="0 0 300 44" className="w-full h-11 rounded-lg bg-surface-950/80 border border-white/5">
              <line x1="0" y1="22" x2="300" y2="22" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                points={evals
                  .map((ev, idx) => {
                    const x = (idx / Math.max(1, evals.length - 1)) * 290 + 5;
                    const clamped = Math.max(-8, Math.min(8, ev));
                    const y = 22 - (clamped / 8) * 18;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
            </svg>
          )}
        </div>
      )}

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
