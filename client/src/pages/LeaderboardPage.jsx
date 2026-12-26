import { useEffect, useState } from 'react';
import { BarChart3, Share2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRANCH_GROUPS } from '../constants/branches';
import { downloadWeeklyShareCard } from '../utils/weeklyCard';
import PlayerBadges from '../components/PlayerBadges';

export default function LeaderboardPage({ onSelectPlayer }) {
  const { API_URL } = useAuth();
  const [players, setPlayers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [branches, setBranches] = useState([]);
  const [viewMode, setViewMode] = useState('players'); // players | branches
  const [colleges, setColleges] = useState([]);
  const [collegeId, setCollegeId] = useState('hbtu-kanpur');
  const [branch, setBranch] = useState('all');
  const [year, setYear] = useState('all');

  useEffect(() => {
    fetch(`${API_URL}/api/colleges`)
      .then((r) => r.json())
      .then((d) => setColleges(d.colleges || []))
      .catch(() => {});
  }, [API_URL]);

  useEffect(() => {
    const params = new URLSearchParams({ collegeId, branch, year });
    fetch(`${API_URL}/api/leaderboard?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setPlayers(d.leaderboard || []))
      .catch(() => {});

    fetch(`${API_URL}/api/leaderboard/branches?collegeId=${collegeId}`)
      .then((r) => r.json())
      .then((d) => setBranches(d.branches || []))
      .catch(() => {});
  }, [API_URL, collegeId, branch, year]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Campus Leaderboard</h1>
            <p className="text-xs text-zinc-400">Filterable by college, branch, and academic year</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => downloadWeeklyShareCard({ topPlayers: players, topBranch: branches[0] })}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Weekly Card
          </button>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find player..."
            className="px-3 py-1.5 rounded-xl bg-surface-900 border border-white/10 text-xs text-white focus:outline-none"
          />
          <div className="flex bg-surface-900 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setViewMode('players')}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${
                viewMode === 'players' ? 'bg-emerald-500/20 text-emerald-300' : 'text-zinc-400'
              }`}
            >
              Players
            </button>
            <button
              onClick={() => setViewMode('branches')}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${
                viewMode === 'branches' ? 'bg-emerald-500/20 text-emerald-300' : 'text-zinc-400'
              }`}
            >
              Branch Standings
            </button>
          </div>
          <select
            value={collegeId}
            onChange={(e) => setCollegeId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface-900 border border-white/10 text-xs text-white focus:outline-none"
          >
            {colleges.map((c) => (
              <option key={c.id} value={c.id}>{c.shortName}</option>
            ))}
          </select>
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface-900 border border-white/10 text-xs text-white focus:outline-none"
          >
            <option value="all">All Branches & Programmes</option>
            {BRANCH_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.value}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface-900 border border-white/10 text-xs text-white focus:outline-none"
          >
            <option value="all">All Years</option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>Year {y}</option>
            ))}
          </select>
        </div>
      </div>

      {viewMode === 'branches' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b, idx) => (
            <div key={b.branch} className="glass rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold text-white">{b.branch}</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                  #{idx + 1} Branch
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Average Elo</span>
                <span className="font-mono font-bold text-emerald-400 text-base">{b.avgElo}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Total Players</span>
                <span className="font-mono text-white">{b.totalPlayers}</span>
              </div>
              {b.topPlayer && (
                <div className="pt-2 border-t border-white/10 text-xs text-zinc-300">
                  Top: <span className="font-semibold text-white">{b.topPlayer.name}</span> ({b.topPlayer.elo})
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-zinc-400 bg-surface-950/50">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Branch / Year</th>
                <th className="py-3 px-4">Elo</th>
                <th className="py-3 px-4">Peak</th>
                <th className="py-3 px-4">W / L / D</th>
                <th className="py-3 px-4">Titles & Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {players
                .filter(
                  (p) =>
                    !searchQuery.trim() ||
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.username.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((p) => (
                <tr
                  key={p.id}
                  onClick={() => onSelectPlayer?.(p.username)}
                  className="hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-zinc-400">#{p.rank}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-white">{p.name}</div>
                    <div className="text-xs text-zinc-500">@{p.username}</div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-zinc-300">
                    {p.branch} • Year {p.year}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">{p.elo}</td>
                  <td className="py-3.5 px-4 font-mono text-zinc-400">{p.peakElo}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-zinc-300">
                    <span className="text-emerald-400">{p.wins}</span> /{' '}
                    <span className="text-rose-400">{p.losses}</span> /{' '}
                    <span className="text-zinc-400">{p.draws}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <PlayerBadges elo={p.elo} tags={p.tags} />
                  </td>
                </tr>
              ))}
              {players.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-500 text-sm">
                    No players match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
