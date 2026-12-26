const OPENINGS = [
  { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'], name: 'Italian Game' },
  { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'], name: 'Ruy Lopez' },
  { moves: ['e4', 'c5'], name: 'Sicilian Defense' },
  { moves: ['e4', 'e6'], name: 'French Defense' },
  { moves: ['e4', 'c6'], name: 'Caro-Kann Defense' },
  { moves: ['d4', 'd5', 'c4'], name: "Queen's Gambit" },
  { moves: ['d4', 'd5', 'Bf4'], name: 'London System' },
  { moves: ['d4', 'Nf6', 'c4', 'g6'], name: "King's Indian Defense" },
  { moves: ['e4', 'e5'], name: "King's Pawn Game" },
  { moves: ['d4', 'd5'], name: "Queen's Pawn Game" },
];

export function detectOpening(history = []) {
  const sans = history.map((m) => (typeof m === 'string' ? m : m.san));
  let matched = null;
  for (const op of OPENINGS) {
    if (sans.length >= op.moves.length) {
      const ok = op.moves.every((mv, i) => sans[i] === mv);
      if (ok && (!matched || op.moves.length > matched.moves.length)) {
        matched = op;
      }
    }
  }
  return matched ? matched.name : null;
}
