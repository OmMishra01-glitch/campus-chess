/**
 * Standard Elo rating calculation:
 * E_A = 1 / (1 + 10^((R_B - R_A) / 400))
 * R_A' = R_A + K * (S_A - E_A)
 *
 * Provisional K = 40 for a player's first 10 games, K = 24 afterward.
 */
export function getKFactor(gamesPlayed) {
  return gamesPlayed < 10 ? 40 : 24;
}

export function calculateEloDelta(ratingA, ratingB, scoreA, gamesPlayedA) {
  const expectedA = 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  const k = getKFactor(gamesPlayedA);
  const delta = Math.round(k * (scoreA - expectedA));
  return delta;
}

export function computeMatchElo(whiteElo, blackElo, whiteGames, blackGames, result) {
  // result: '1-0' | '0-1' | '1/2-1/2'
  let scoreWhite = 0.5;
  let scoreBlack = 0.5;
  if (result === '1-0') {
    scoreWhite = 1;
    scoreBlack = 0;
  } else if (result === '0-1') {
    scoreWhite = 0;
    scoreBlack = 1;
  }

  const whiteDelta = calculateEloDelta(whiteElo, blackElo, scoreWhite, whiteGames);
  const blackDelta = calculateEloDelta(blackElo, whiteElo, scoreBlack, blackGames);

  return {
    whiteDelta,
    blackDelta,
    newWhiteElo: Math.max(100, whiteElo + whiteDelta),
    newBlackElo: Math.max(100, blackElo + blackDelta),
  };
}
