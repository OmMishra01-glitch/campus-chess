import { Chess } from 'chess.js';

export const CAMPUS_BOTS = [
  {
    id: 'rookie',
    name: 'Rookie Bot',
    tier: 'Basics',
    elo: 500,
    depth: 1,
    blunderRate: 0.35,
    desc: 'Friendly hostel beginner. Great for learning fundamentals.',
  },
  {
    id: 'hostel-champ',
    name: 'Hostel Champ',
    tier: 'Intermediate',
    elo: 900,
    depth: 2,
    blunderRate: 0.12,
    desc: 'Spots hanging pieces and basic tactical forks.',
  },
  {
    id: 'lab-tactician',
    name: 'Lab Tactician',
    tier: 'High',
    elo: 1300,
    depth: 3,
    blunderRate: 0.03,
    desc: 'Strong positional play with piece-square awareness.',
  },
  {
    id: 'hbtu-gm',
    name: 'HBTU Grandmaster',
    tier: 'Legend',
    elo: 1700,
    depth: 3,
    blunderRate: 0,
    desc: 'Ruthless tactical calculation and endgame precision.',
  },
];

const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };

const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 25, 25, 10, 5, 5],
  [0, 0, 0, 20, 20, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

function evaluateBoard(chess) {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate()) return 0;

  let total = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      let val = PIECE_VALUES[sq.type] || 0;
      if (sq.type === 'p') {
        val += sq.color === 'w' ? PAWN_PST[r][c] : PAWN_PST[7 - r][c];
      } else if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
        val += 15;
      }
      total += sq.color === 'w' ? val : -val;
    }
  }
  return total;
}

function minimax(chess, depth, alpha, beta, isMaximizing) {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves({ verbose: true });
  // Order captures first for faster alpha-beta pruning
  moves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const m of moves) {
      chess.move(m);
      const ev = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      if (ev > maxEval) maxEval = ev;
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const m of moves) {
      chess.move(m);
      const ev = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      if (ev < minEval) minEval = ev;
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function getBotMove(fen, bot) {
  const chess = new Chess(fen);
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) return null;

  if (bot.blunderRate && Math.random() < bot.blunderRate) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  const isWhite = chess.turn() === 'w';
  let bestMove = moves[0];
  let bestVal = isWhite ? -Infinity : Infinity;

  moves.sort((a, b) => (b.captured ? 1 : 0) - (a.captured ? 1 : 0));

  for (const m of moves) {
    chess.move(m);
    const val = minimax(chess, bot.depth - 1, -Infinity, Infinity, !isWhite);
    chess.undo();

    if (isWhite && val > bestVal) {
      bestVal = val;
      bestMove = m;
    } else if (!isWhite && val < bestVal) {
      bestVal = val;
      bestMove = m;
    }
  }

  return bestMove;
}
