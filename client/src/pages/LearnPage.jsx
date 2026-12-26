import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import {
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Lightbulb,
  ArrowRight,
  Award,
  FlipVertical2,
} from 'lucide-react';
import { LESSONS, LEARNING_TIERS } from '../data/lessons';
import { useAuth } from '../context/AuthContext';
import { getSavedBoardTheme } from '../utils/boardThemes';
import { playChessSound } from '../utils/chessSounds';
import PgnViewer from '../components/PgnViewer';

const TIER_VIDEOS = {
  Basics: {
    range: '0–500 Elo',
    title: 'Chessbrah — Building Habits (0–500 Elo)',
    embedId: 'ibDX4ReEikQ',
    url: 'https://www.youtube.com/watch?v=ibDX4ReEikQ',
  },
  Intermediate: {
    range: '500–1000 Elo',
    title: 'Chessbrah — Building Habits (500–600 Elo) & Principles',
    embedId: 'K82MVHQjmZ4',
    url: 'https://www.youtube.com/watch?v=K82MVHQjmZ4',
  },
  High: {
    range: '1000–1500 Elo',
    title: 'Openings, Thought Process & Speedrun Mastery',
    embedId: 'ibDX4ReEikQ',
    url: 'https://www.youtube.com/watch?v=ibDX4ReEikQ',
  },
  Legend: {
    range: '1500–2000+ Elo',
    title: 'Chessbrah — Endgames & Calculation (1700–1800 Elo)',
    embedId: 'YKfuOYGhA7k',
    url: 'https://www.youtube.com/watch?v=YKfuOYGhA7k',
  },
};

export default function LearnPage() {
  const { user, token, refreshUser, API_URL } = useAuth();
  const [activeTier, setActiveTier] = useState('Basics');
  const tierLessons = LESSONS.filter((l) => l.tier === activeTier);
  const [selectedId, setSelectedId] = useState(tierLessons[0].id);
  const lesson = LESSONS.find((l) => l.id === selectedId) || tierLessons[0];

  const [fen, setFen] = useState(lesson.fen);
  const [status, setStatus] = useState('idle'); // idle, solved, wrong
  const [showHint, setShowHint] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const boardTheme = getSavedBoardTheme();
  const soundEnabled = localStorage.getItem('cc_sound') !== 'false';

  const [completedIds, setCompletedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cc_mastered') || '[]');
    } catch {
      return [];
    }
  });

  const [recentGames, setRecentGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    setFen(lesson.fen);
    setStatus('idle');
    setShowHint(false);
  }, [lesson]);

  useEffect(() => {
    fetch(`${API_URL}/api/games/recent`)
      .then((r) => r.json())
      .then((d) => {
        setRecentGames(d.games || []);
        if (d.games?.length > 0) setSelectedGame(d.games[0]);
      })
      .catch(() => {});
  }, [API_URL]);

  const markMastered = async (id) => {
    if (completedIds.includes(id)) return;
    const updated = [...completedIds, id];
    setCompletedIds(updated);
    localStorage.setItem('cc_mastered', JSON.stringify(updated));

    if (user && token) {
      const nextLearningRating = 500 + updated.length * 25;
      fetch(`${API_URL}/api/users/progress`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          learningRating: nextLearningRating,
          completedLessons: updated,
        }),
      }).catch(() => {});

      if (updated.length >= LESSONS.length) {
        await fetch(`${API_URL}/api/users/me/badge`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ badge: 'HBTU Scholar' }),
        });
      }
      refreshUser();
    }
  };

  const handleDrop = (source, target) => {
    if (status === 'solved') return false;
    const c = new Chess(fen);
    try {
      const move = c.move({ from: source, to: target, promotion: 'q' });
      if (!move) return false;
      if (source === lesson.solution.from && target === lesson.solution.to) {
        setFen(c.fen());
        setStatus('solved');
        playChessSound('capture', soundEnabled);
        markMastered(lesson.id);
        return true;
      } else {
        setStatus('wrong');
        playChessSound('check', soundEnabled);
        return false;
      }
    } catch {
      return false;
    }
  };

  const handleNextLesson = () => {
    const idx = tierLessons.findIndex((l) => l.id === lesson.id);
    if (idx < tierLessons.length - 1) {
      setSelectedId(tierLessons[idx + 1].id);
    } else {
      const nextTierIdx = (LEARNING_TIERS.indexOf(activeTier) + 1) % LEARNING_TIERS.length;
      const nextTier = LEARNING_TIERS[nextTierIdx];
      setActiveTier(nextTier);
      setSelectedId(LESSONS.find((l) => l.tier === nextTier).id);
    }
  };

  const learningRating = 500 + completedIds.length * 25;
  const progressPct = Math.round((completedIds.length / LESSONS.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">4-Tier Learning Hub</h1>
            <p className="text-xs text-zinc-400">
              Basics → Intermediate → High → Legend • Learning Rating:{' '}
              <span className="font-mono font-bold text-purple-300">{learningRating}</span>
            </p>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="glass rounded-xl px-4 py-2.5 min-w-[220px]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-zinc-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-purple-400" /> Progress
            </span>
            <span className="font-mono font-bold text-white">
              {completedIds.length} / {LESSONS.length} Mastered
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4 Tier Tabs */}
      <div className="flex flex-wrap gap-2 bg-surface-900/70 p-1 rounded-xl border border-white/10 w-fit">
        {LEARNING_TIERS.map((tier) => (
          <button
            key={tier}
            onClick={() => {
              setActiveTier(tier);
              setSelectedId(LESSONS.find((l) => l.tier === tier).id);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTier === tier
                ? 'bg-purple-500/20 text-purple-200 border border-purple-500/40'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tier}
          </button>
        ))}
      </div>

      {/* Curated YouTube Roadmap Video for Active Tier */}
      {TIER_VIDEOS[activeTier] && (
        <div className="glass rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-5 space-y-2">
            <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
              {TIER_VIDEOS[activeTier].range} Video Lesson
            </span>
            <h3 className="text-lg font-bold text-white">{TIER_VIDEOS[activeTier].title}</h3>
            <p className="text-xs text-zinc-400">
              Watch the curated masterclass for this Elo bracket, then solve the interactive board lessons below.
            </p>
            <a
              href={TIER_VIDEOS[activeTier].url}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-xs text-emerald-400 hover:underline pt-1"
            >
              Open on YouTube ↗
            </a>
          </div>
          <div className="lg:col-span-7 aspect-video rounded-xl overflow-hidden border border-white/10 bg-black">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube-nocookie.com/embed/${TIER_VIDEOS[activeTier].embedId}`}
              title={TIER_VIDEOS[activeTier].title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Interactive Lesson Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2.5">
          {tierLessons.map((l) => {
            const done = completedIds.includes(l.id);
            return (
              <button
                key={l.id}
                onClick={() => setSelectedId(l.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                  lesson.id === l.id
                    ? 'glass border-purple-500/50 bg-purple-500/10'
                    : 'glass glass-hover border-white/10'
                }`}
              >
                <div>
                  <div className="text-[11px] font-mono text-purple-300">{l.category}</div>
                  <div className="text-sm font-semibold text-white mt-0.5">{l.title}</div>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 glass rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-xl overflow-hidden border border-white/10 touch-none">
            <Chessboard
              position={fen}
              onPieceDrop={handleDrop}
              boardOrientation={flipped ? 'black' : 'white'}
              animationDuration={150}
              customDarkSquareStyle={{ backgroundColor: boardTheme.dark }}
              customLightSquareStyle={{ backgroundColor: boardTheme.light }}
            />
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-xs font-mono text-purple-400">{lesson.tier} • {lesson.category}</span>
              <h2 className="text-xl font-bold text-white mt-1">{lesson.title}</h2>
            </div>

            {status === 'idle' && (
              <div className="p-3.5 rounded-xl bg-surface-950/70 border border-white/10 text-xs text-zinc-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                Find the best move on the board! Drag a piece to solve.
              </div>
            )}

            {showHint && status !== 'solved' && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                <strong>Hint:</strong> {lesson.hint}
              </div>
            )}

            {status === 'wrong' && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300">
                Not quite! Try again or use a hint.
              </div>
            )}

            {status === 'solved' && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Mastered! (+25 Learning Rating)
                </div>
                <p className="text-xs text-zinc-200 leading-relaxed">{lesson.explanation}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFlipped((f) => !f)}
                className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
              >
                <FlipVertical2 className="w-3.5 h-3.5 text-emerald-400" />
                Flip
              </button>
              <button
                onClick={() => setShowHint((h) => !h)}
                className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-amber-300 flex items-center gap-1.5"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Hint
              </button>
              <button
                onClick={() => {
                  setFen(lesson.fen);
                  setStatus('idle');
                }}
                className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                onClick={handleNextLesson}
                className="px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-xs font-semibold flex items-center gap-1.5 ml-auto"
              >
                Next
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Post-Game PGN Replay */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Post-Game PGN Replay</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2">
            {recentGames.map((g) => (
              <button
                key={g.id}
                onClick={() => setSelectedGame(g)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  selectedGame?.id === g.id
                    ? 'glass border-emerald-500/50 bg-emerald-500/10'
                    : 'glass glass-hover'
                }`}
              >
                <div className="flex items-center justify-between text-sm font-semibold text-white">
                  <span>{g.whiteName} vs {g.blackName}</span>
                  <span className="font-mono text-xs text-emerald-400">{g.result}</span>
                </div>
                <div className="text-xs text-zinc-400 mt-1">
                  {g.timeControl} • {g.resultReason}
                </div>
              </button>
            ))}
          </div>
          <div className="lg:col-span-7">
            {selectedGame && (
              <PgnViewer
                pgn={selectedGame.pgn}
                title={`${selectedGame.whiteName} vs ${selectedGame.blackName} (${selectedGame.result})`}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
