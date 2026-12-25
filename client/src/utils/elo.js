export function getEloTier(elo = 500) {
  if (elo >= 1300) return { name: 'College Master', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
  if (elo >= 1100) return { name: 'Campus Candidate', color: 'text-purple-300 bg-purple-500/15 border-purple-500/30' };
  if (elo >= 900) return { name: 'Hostel Tactician', color: 'text-blue-300 bg-blue-500/15 border-blue-500/30' };
  if (elo >= 700) return { name: 'Rook Rookie', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' };
  return { name: 'Campus Novice', color: 'text-zinc-300 bg-zinc-500/15 border-zinc-500/30' };
}

export function getTagStyle(tag) {
  switch (tag) {
    case 'College Champion':
      return 'text-amber-300 bg-amber-500/15 border-amber-500/40';
    case 'College Winner':
      return 'text-yellow-300 bg-yellow-500/15 border-yellow-500/40';
    case 'Streak King':
      return 'text-rose-300 bg-rose-500/15 border-rose-500/40';
    case 'Giant Killer':
      return 'text-cyan-300 bg-cyan-500/15 border-cyan-500/40';
    default:
      return 'text-zinc-300 bg-zinc-500/15 border-zinc-500/30';
  }
}

export function formatMs(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
