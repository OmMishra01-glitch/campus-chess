export const LEARNING_TIERS = ['Basics', 'Intermediate', 'High', 'Legend'];

export const LESSONS = [
  // Basics (3)
  {
    id: 'basics-italian',
    tier: 'Basics',
    title: 'Italian Game',
    category: 'Opening • Classical',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: { from: 'f1', to: 'c4' },
    hint: 'Develop your light-squared Bishop to target the weak f7 pawn.',
    explanation:
      'Bc4! The Italian Game develops a piece toward the center and eyes Black’s weakest square, f7, preparing quick castling.',
  },
  {
    id: 'basics-backrank',
    tier: 'Basics',
    title: 'Back-Rank Checkmate',
    category: 'Checkmate • Pattern',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    solution: { from: 'a1', to: 'a8' },
    hint: 'Deliver checkmate on the 8th rank.',
    explanation:
      'Ra8#! Black’s pawns on f7, g7, and h7 trap their own King on the back rank.',
  },
  {
    id: 'basics-kq',
    tier: 'Basics',
    title: 'King + Queen Checkmate',
    category: 'Endgame • Mate',
    fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
    solution: { from: 'f7', to: 'g7' },
    hint: 'Support your Queen with your King right in front of the enemy King.',
    explanation:
      'Qg7#! With your King on g6 guarding g7, the Queen delivers an immediate checkmate.',
  },

  // Intermediate (3)
  {
    id: 'int-sicilian',
    tier: 'Intermediate',
    title: 'Sicilian Defense',
    category: 'Opening • Asymmetric',
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    solution: { from: 'c7', to: 'c5' },
    hint: 'Fight for the d4 square asymmetrically with a flank pawn.',
    explanation:
      'c5! The Sicilian Defense fights for central control over d4 without mirroring White.',
  },
  {
    id: 'int-fork',
    tier: 'Intermediate',
    title: 'The Royal Knight Fork',
    category: 'Tactics • Fork',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    solution: { from: 'f3', to: 'g5' },
    hint: 'Jump your Knight toward f7 to threaten a fork on Queen and Rook.',
    explanation:
      'Ng5! This eyes f7—if Black ignores it, Nxf7 forks the Queen and Rook.',
  },
  {
    id: 'int-pin',
    tier: 'Intermediate',
    title: 'Absolute Pin (Ruy Lopez)',
    category: 'Tactics • Pin',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: { from: 'f1', to: 'b5' },
    hint: 'Pin the c6 Knight directly to the Black King.',
    explanation:
      'Bb5! The c6 Knight is pinned to the King, meaning it cannot move without exposing the King.',
  },

  // High (3)
  {
    id: 'high-queens-gambit',
    tier: 'High',
    title: "Queen's Gambit",
    category: 'Opening • Positional',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    solution: { from: 'c2', to: 'c4' },
    hint: 'Offer a wing pawn to deflect Black’s central d5 pawn.',
    explanation:
      'c4! White offers a temporary pawn sacrifice to undermine Black’s d5 center.',
  },
  {
    id: 'high-discovered',
    tier: 'High',
    title: 'Discovered Attack',
    category: 'Tactics • Discovery',
    fen: '4k3/8/8/4r3/8/8/4B3/4R1K1 w - - 0 1',
    solution: { from: 'e2', to: 'b5' },
    hint: 'Move your Bishop with check to unleash the Rook behind it.',
    explanation:
      'Bb5+! Moving the Bishop gives check while uncovering the Rook on e1 attacking Black’s Rook on e5.',
  },
  {
    id: 'high-ladder',
    tier: 'High',
    title: 'Ladder Checkmate',
    category: 'Endgame • Two Rooks',
    fen: '6k1/R7/1R6/8/8/8/8/6K1 w - - 0 1',
    solution: { from: 'b6', to: 'b8' },
    hint: 'Use your second Rook to deliver checkmate on the 8th rank.',
    explanation:
      'Rb8#! The a7 Rook cuts off the 7th rank while the b8 Rook delivers the final blow.',
  },

  // Legend (3)
  {
    id: 'legend-london',
    tier: 'Legend',
    title: 'London System Setup',
    category: 'Opening • Solid',
    fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
    solution: { from: 'c1', to: 'f4' },
    hint: 'Develop your dark-squared Bishop outside the pawn chain before playing e3.',
    explanation:
      'Bf4! Developing the Bishop to f4 first prevents it from being trapped behind e3.',
  },
  {
    id: 'legend-skewer',
    tier: 'Legend',
    title: 'Battery Skewer Mate',
    category: 'Tactics • Skewer',
    fen: '4k3/8/8/8/8/8/4Q3/4R1K1 w - - 0 1',
    solution: { from: 'e2', to: 'e7' },
    hint: 'Use your Rook on e1 to support a Queen checkmate.',
    explanation:
      'Qe7#! Lining up your Queen and Rook on an open file creates an unstoppable battery.',
  },
  {
    id: 'legend-opposition',
    tier: 'Legend',
    title: 'Direct Opposition',
    category: 'Endgame • King & Pawn',
    fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    solution: { from: 'e5', to: 'e6' },
    hint: 'Push your pawn to seize key squares and force Black’s King back.',
    explanation:
      'e6! Advancing the pawn while your King controls the key squares guarantees promotion.',
  },
];

export const PUZZLES = [
  {
    id: 'puz-1',
    tier: 'Basics',
    theme: 'Back Rank',
    rating: 520,
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    solution: { from: 'd1', to: 'd8' },
    hint: 'Black’s King has no escape squares on the 7th rank.',
  },
  {
    id: 'puz-2',
    tier: 'Basics',
    theme: 'Mate in 1',
    rating: 540,
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solution: { from: 'h5', to: 'f7' },
    hint: 'Scholar’s Mate! Target the f7 square.',
  },
  {
    id: 'puz-3',
    tier: 'Intermediate',
    theme: 'Fork',
    rating: 680,
    fen: '4k3/8/8/3N4/8/8/8/4K2r w - - 0 1',
    solution: { from: 'd5', to: 'f6' },
    hint: 'Check the King and attack the Rook at the same time? Wait—find a Knight check!',
  },
  {
    id: 'puz-4',
    tier: 'Intermediate',
    theme: 'Pin',
    rating: 720,
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    solution: { from: 'f1', to: 'b5' },
    hint: 'Pin the Knight on c6 to the Black King.',
  },
  {
    id: 'puz-5',
    tier: 'High',
    theme: 'Skewer',
    rating: 860,
    fen: '4k3/8/8/8/8/8/4Q3/4R1K1 w - - 0 1',
    solution: { from: 'e2', to: 'e7' },
    hint: 'Deliver checkmate supported by the e1 Rook.',
  },
  {
    id: 'puz-6',
    tier: 'Legend',
    theme: 'Endgame',
    rating: 1020,
    fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    solution: { from: 'e5', to: 'e6' },
    hint: 'Push the pawn to maintain opposition.',
  },
];
