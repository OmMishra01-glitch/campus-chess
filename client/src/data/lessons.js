export const LESSONS = [
  // Track 1: Openings (4)
  {
    id: 'opening-italian',
    track: 'Openings',
    title: 'Italian Game',
    category: 'Opening • Classical',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: { from: 'f1', to: 'c4' },
    hint: 'Develop your light-squared Bishop to target the weak f7 pawn.',
    explanation:
      'Bc4! The Italian Game develops a piece toward the center and eyes Black’s weakest square, f7, preparing quick castling.',
  },
  {
    id: 'opening-sicilian',
    track: 'Openings',
    title: 'Sicilian Defense',
    category: 'Opening • Asymmetric',
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    solution: { from: 'c7', to: 'c5' },
    hint: 'Fight for the d4 square asymmetrically with a flank pawn.',
    explanation:
      'c5! The Sicilian Defense is the most popular response to 1.e4, immediately fighting for central control over d4 without mirroring White.',
  },
  {
    id: 'opening-queens-gambit',
    track: 'Openings',
    title: "Queen's Gambit",
    category: 'Opening • Positional',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    solution: { from: 'c2', to: 'c4' },
    hint: 'Offer a wing pawn to deflect Black’s central d5 pawn.',
    explanation:
      'c4! White offers a temporary pawn sacrifice to undermine Black’s d5 center and gain strong central space.',
  },
  {
    id: 'opening-london',
    track: 'Openings',
    title: 'London System',
    category: 'Opening • Solid',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    solution: { from: 'c1', to: 'f4' },
    hint: 'Develop your dark-squared Bishop outside the pawn chain before playing e3.',
    explanation:
      'Bf4! The hallmark of the London System: develop the Bishop to f4 first so it isn’t trapped behind e3.',
  },

  // Track 2: Tactics & Puzzles (5)
  {
    id: 'tactic-fork',
    track: 'Tactics',
    title: 'The Royal Knight Fork',
    category: 'Tactics • Fork',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    solution: { from: 'f3', to: 'g5' },
    hint: 'Jump your Knight toward f7 to threaten a fork on Queen and Rook.',
    explanation:
      'Ng5! This eyes f7—the only square defended solely by the Black King. If Black ignores it, Nxf7 forks the Queen and Rook.',
  },
  {
    id: 'tactic-pin',
    track: 'Tactics',
    title: 'Absolute Pin (Ruy Lopez)',
    category: 'Tactics • Pin',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: { from: 'f1', to: 'b5' },
    hint: 'Pin the c6 Knight directly to the Black King.',
    explanation:
      'Bb5! The c6 Knight is pinned to the King, meaning it cannot move without exposing the King.',
  },
  {
    id: 'tactic-backrank',
    track: 'Tactics',
    title: 'Back-Rank Checkmate',
    category: 'Tactics • Checkmate',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    solution: { from: 'a1', to: 'a8' },
    hint: 'Deliver checkmate on the 8th rank.',
    explanation:
      'Ra8#! Black’s pawns on f7, g7, and h7 trap their own King on the back rank.',
  },
  {
    id: 'tactic-skewer',
    track: 'Tactics',
    title: 'Battery Skewer Mate',
    category: 'Tactics • Skewer',
    fen: '4k3/8/8/8/8/8/4Q3/4R1K1 w - - 0 1',
    solution: { from: 'e2', to: 'e7' },
    hint: 'Use your Rook on e1 to support a Queen checkmate.',
    explanation:
      'Qe7#! Lining up your Queen and Rook on an open file creates an unstoppable battery.',
  },
  {
    id: 'tactic-discovered',
    track: 'Tactics',
    title: 'Discovered Attack',
    category: 'Tactics • Discovery',
    fen: '4k3/8/8/4r3/8/8/4B3/4R1K1 w - - 0 1',
    solution: { from: 'e2', to: 'b5' },
    hint: 'Move your Bishop with check to unleash the Rook behind it.',
    explanation:
      'Bb5+! Moving the Bishop gives check while uncovering the Rook on e1 attacking Black’s Rook on e5.',
  },

  // Track 3: Endgame Essentials (3)
  {
    id: 'endgame-kq',
    track: 'Endgames',
    title: 'King + Queen Checkmate',
    category: 'Endgame • Mate',
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    solution: { from: 'f7', to: 'g7' },
    hint: 'Support your Queen with your King right in front of the enemy King.',
    explanation:
      'Qg7#! With your King on g6 guarding g7, the Queen delivers an immediate checkmate.',
  },
  {
    id: 'endgame-opposition',
    track: 'Endgames',
    title: 'Direct Opposition',
    category: 'Endgame • King & Pawn',
    fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    solution: { from: 'e5', to: 'e6' },
    hint: 'Push your pawn with check or advance to seize key squares.',
    explanation:
      'e6! Advancing the pawn while your King already controls the key squares forces Black’s King back and guarantees promotion.',
  },
  {
    id: 'endgame-ladder',
    track: 'Endgames',
    title: 'Ladder Checkmate',
    category: 'Endgame • Two Rooks',
    fen: '6k1/R7/1R6/8/8/8/8/6K1 w - - 0 1',
    solution: { from: 'b6', to: 'b8' },
    hint: 'Use your second Rook to deliver checkmate on the 8th rank.',
    explanation:
      'Rb8#! The a7 Rook cuts off the 7th rank while the b8 Rook delivers the final blow.',
  },
];
