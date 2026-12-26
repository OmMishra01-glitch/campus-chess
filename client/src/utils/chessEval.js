import { Chess } from 'chess.js';

const PIECE_VALUES = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0 };

/**
 * Fast, zero-dependency client-side static evaluation in pawns (+White, -Black).
 */
export function evaluateFen(fen) {
  try {
    const c = new Chess(fen);
    if (c.isCheckmate()) {
      return c.turn() === 'w' ? -99 : 99;
    }
    if (c.isDraw() || c.isStalemate()) return 0;

    let score = 0;
    const board = c.board();
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        const sq = board[r][col];
        if (!sq) continue;
        const val = PIECE_VALUES[sq.type] || 0;
        const centerBonus = r >= 2 && r <= 5 && col >= 2 && col <= 5 ? 0.15 : 0;
        score += sq.color === 'w' ? val + centerBonus : -(val + centerBonus);
      }
    }
    return Number(score.toFixed(1));
  } catch {
    return 0;
  }
}

export function getMoveQualityBadge(cpLoss, isSacrifice = false) {
  if (isSacrifice && cpLoss <= 0.3) {
    return { label: 'Brilliant !!', color: 'text-cyan-300 bg-cyan-500/20 border-cyan-500/40' };
  }
  if (cpLoss <= 0.2) return { label: 'Best', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' };
  if (cpLoss <= 0.6) return { label: 'Good', color: 'text-sky-300 bg-sky-500/15 border-sky-500/30' };
  if (cpLoss <= 1.2) return { label: 'Inaccuracy ?', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
  if (cpLoss <= 2.5) return { label: 'Mistake ?', color: 'text-orange-300 bg-orange-500/15 border-orange-500/30' };
  return { label: 'Blunder ??', color: 'text-rose-300 bg-rose-500/15 border-rose-500/30' };
}

export function computeAccuracy(losses = []) {
  if (losses.length === 0) return 100;
  const avgLoss = losses.reduce((s, l) => s + Math.min(4, l), 0) / losses.length;
  return Math.max(25, Math.min(99, Math.round(100 - avgLoss * 18)));
}

export function computeMaterial(fen) {
  try {
    const c = new Chess(fen);
    let w = 0;
    let b = 0;
    for (const row of c.board()) {
      for (const sq of row) {
        if (!sq) continue;
        const v = Math.round(PIECE_VALUES[sq.type] || 0);
        if (sq.color === 'w') w += v;
        else b += v;
      }
    }
    return { white: w, black: b, diff: w - b };
  } catch {
    return { white: 0, black: 0, diff: 0 };
  }
}
