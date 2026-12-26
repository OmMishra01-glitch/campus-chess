import { Trophy, TrendingUp, TrendingDown, RotateCcw, Share2 } from 'lucide-react';
import { downloadWinCard } from '../utils/winCard';

export default function GameOverModal({ game, userId, onClose, onNewGame, onRematch }) {
  if (!game || game.status !== 'completed') return null;

  const isWhite = game.white?.userId === userId;
  const isBlack = game.black?.userId === userId;

  let headline = 'Game Over';
  if (game.result === '1/2-1/2') headline = 'Draw';
  else if ((game.result === '1-0' && isWhite) || (game.result === '0-1' && isBlack)) headline = 'Victory!';
  else if (isWhite || isBlack) headline = 'Defeat';

  const myDelta = isWhite
    ? game.eloSummary?.whiteDelta
    : isBlack
    ? game.eloSummary?.blackDelta
    : null;

  const myNewElo = isWhite
    ? game.eloSummary?.newWhiteElo
    : isBlack
    ? game.eloSummary?.newBlackElo
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto mb-3">
          <Trophy className="w-6 h-6 text-emerald-400" />
        </div>
        <h2 className="text-2xl font-bold text-white">{headline}</h2>
        <p className="text-sm text-zinc-400 capitalize mt-1">
          {game.result} • {game.resultReason}
        </p>

        {myDelta !== null && myDelta !== undefined && (
          <div className="mt-5 p-4 rounded-xl bg-surface-950/80 border border-white/10 flex items-center justify-between">
            <span className="text-sm text-zinc-400">New Rating</span>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-lg font-bold text-white">{myNewElo}</span>
              <span
                className={`text-sm font-semibold flex items-center gap-0.5 ${
                  myDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {myDelta >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {myDelta >= 0 ? `+${myDelta}` : myDelta}
              </span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-200 text-xs font-medium transition-colors"
          >
            Review Game
          </button>
          {headline === 'Victory!' && myNewElo && (
            <button
              onClick={() =>
                downloadWinCard({
                  playerName: isWhite ? game.white?.name : game.black?.name,
                  username: isWhite ? game.white?.username : game.black?.username,
                  branch: 'HBTU',
                  eloDelta: myDelta || 0,
                  newElo: myNewElo,
                })
              }
              className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-semibold flex items-center gap-1"
            >
              <Share2 className="w-3.5 h-3.5" /> Win Card
            </button>
          )}
          {onRematch && (
            <button
              onClick={onRematch}
              className="flex-1 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-zinc-950 text-xs font-semibold transition-colors"
            >
              Rematch
            </button>
          )}
          <button
            onClick={onNewGame}
            className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Lobby
          </button>
        </div>
      </div>
    </div>
  );
}
