export const LESSONS = [
  {
    id: 'fork-knight',
    title: 'The Royal Knight Fork',
    category: 'Tactics • Fork',
    difficulty: 'Beginner',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    solution: { from: 'f3', to: 'g5' },
    explanation:
      'Play Ng5! This eyes the weak f7 square—the only square defended solely by the Black King. If Black ignores it, Nxf7 forks the Queen on d8 and the Rook on h8.',
    nextHint: 'White threatens Nxf7, forking Queen and Rook.',
  },
  {
    id: 'pin-bishop',
    title: 'Absolute Pin on the Knight',
    category: 'Tactics • Pin',
    difficulty: 'Beginner',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: { from: 'f1', to: 'b5' },
    explanation:
      'Play Bb5! This is the Ruy Lopez pin. The c6 Knight is pinned to the Black King, meaning it cannot move without exposing the King (or losing material).',
    nextHint: 'Always look for diagonals that align your Bishop with the enemy King.',
  },
  {
    id: 'back-rank-mate',
    title: 'Back-Rank Checkmate',
    category: 'Checkmate • Pattern',
    difficulty: 'Beginner',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    solution: { from: 'a1', to: 'a8' },
    explanation:
      'Play Ra8#! Because Black’s pawns on f7, g7, and h7 form a wall, the Black King has no escape squares on the 7th rank.',
    nextHint: 'Create "luft" (an escape square like h6) for your own King to avoid this!',
  },
  {
    id: 'skewer-rook',
    title: 'The Deadly Skewer',
    category: 'Tactics • Skewer',
    difficulty: 'Intermediate',
    fen: '4k3/8/8/8/8/8/4Q3/4R1K1 w - - 0 1',
    solution: { from: 'e2', to: 'e7' },
    explanation:
      'Play Qe7#! Wait—here Qe7+ forces the King to move, or even better, if the Queen is defended by the Rook on e1, it is checkmate! Skewers and battery attacks win games.',
    nextHint: 'Line up your Queen and Rook on open files.',
  },
];
