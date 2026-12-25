/**
 * Automatic Elo Tiers & Dynamic Campus Tags
 */
export function getEloTier(elo) {
  if (elo >= 1300) return { name: 'College Master', color: 'amber', min: 1300 };
  if (elo >= 1100) return { name: 'Campus Candidate', color: 'purple', min: 1100 };
  if (elo >= 900) return { name: 'Hostel Tactician', color: 'blue', min: 900 };
  if (elo >= 700) return { name: 'Rook Rookie', color: 'emerald', min: 700 };
  return { name: 'Campus Novice', color: 'slate', min: 500 };
}

export const DYNAMIC_TAGS = {
  COLLEGE_CHAMPION: 'College Champion',
  COLLEGE_WINNER: 'College Winner',
  STREAK_KING: 'Streak King',
  GIANT_KILLER: 'Giant Killer',
};

/**
 * Recompute campus-wide dynamic tags (College Champion & Streak King)
 * while preserving earned event tags (College Winner, Giant Killer).
 */
export function recomputeCampusTags(users) {
  if (!users || users.length === 0) return;

  // Group by collegeId
  const byCollege = new Map();
  for (const u of users) {
    if (!byCollege.has(u.collegeId)) byCollege.set(u.collegeId, []);
    byCollege.get(u.collegeId).push(u);
  }

  for (const collegeUsers of byCollege.values()) {
    // Find #1 Elo
    let topEloUser = null;
    let topStreakUser = null;

    for (const u of collegeUsers) {
      if (!topEloUser || u.elo > topEloUser.elo) topEloUser = u;
      if (!topStreakUser || u.bestStreak > topStreakUser.bestStreak) topStreakUser = u;
    }

    for (const u of collegeUsers) {
      const preserved = (u.tags || []).filter(
        (t) => t !== DYNAMIC_TAGS.COLLEGE_CHAMPION && t !== DYNAMIC_TAGS.STREAK_KING
      );
      if (topEloUser && u.id === topEloUser.id) {
        preserved.push(DYNAMIC_TAGS.COLLEGE_CHAMPION);
      }
      if (topStreakUser && topStreakUser.bestStreak >= 3 && u.id === topStreakUser.id) {
        preserved.push(DYNAMIC_TAGS.STREAK_KING);
      }
      u.tags = Array.from(new Set(preserved));
    }
  }
}
