import { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function PgnViewer({ pgn, title }) {
  const { fens, moves } = useMemo(() => {
    const c = new Chess();
    try {
      c.loadPgn(pgn || '');
    } catch {
      return { fens: [new Chess().fen()], moves: [] };
    }
    const history = c.history();
    const replay = new Chess();
    const positions = [replay.fen()];
    for (const m of history) {
      replay.move(m);
      positions.push(replay.fen());
    }
    return { fens: positions, moves: history };
  }, [pgn]);

  const [step, setStep] = useState(0);

  return (
    <div className="glass rounded-2xl p-4 space-y-4">
      {title && <h3 className="text-sm font-semibold text-white">{title}</h3>}
      <div className="max-w-[360px] mx-auto rounded-xl overflow-hidden border border-white/10">
        <Chessboard position={fens[step]} arePiecesDraggable={false} />
      </div>
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => setStep(0)}
          disabled={step === 0}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-mono text-zinc-400 px-3">
          Move {step} / {moves.length}
        </span>
        <button
          onClick={() => setStep((s) => Math.min(moves.length, s + 1))}
          disabled={step === moves.length}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => setStep(moves.length)}
          disabled={step === moves.length}
          className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 disabled:opacity-30 text-zinc-200"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
