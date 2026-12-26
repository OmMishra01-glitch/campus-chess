import { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { Bot, FlipVertical2, RotateCcw, Swords } from 'lucide-react';
import { CAMPUS_BOTS, getBotMove } from '../utils/chessBot';
import { getSavedBoardTheme, getSavedPieceStyle } from '../utils/boardThemes';
import { playChessSound } from '../utils/chessSounds';
import { detectOpening } from '../utils/openings';
import { evaluateFen, computeMaterial } from '../utils/chessEval';

export default function BotsPage() {
  const [selectedBot, setSelectedBot] = useState(CAMPUS_BOTS[0]);
  const [playerColor, setPlayerColor] = useState('w'); // w | b
  const [game, setGame] = useState(null); // Chess instance
  const [fen, setFen] = useState(new Chess().fen());
  const [flipped, setFlipped] = useState(false);
  const [showEval, setShowEval] = useState(true);
  const [resultText, setResultText] = useState('');

  const boardTheme = getSavedBoardTheme();
  const pieceStyle = getSavedPieceStyle();
  const soundEnabled = localStorage.getItem('cc_sound') !== 'false';

  const startBotGame = (bot, colorChoice) => {
    const actualColor =
      colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;
    const c = new Chess();
    setSelectedBot(bot);
    setPlayerColor(actualColor);
    setFlipped(actualColor === 'b');
    setGame(c);
    setFen(c.fen());
    setResultText('');
  };

  useEffect(() => {
    if (!game || resultText) return;
    if (game.isGameOver()) {
      if (game.isCheckmate()) {
        setResultText(game.turn() === playerColor ? `${selectedBot.name} wins by Checkmate` : 'You win by Checkmate!');
      } else {
        setResultText('Draw!');
      }
      playChessSound('gameOver', soundEnabled);
      return;
    }

    if (game.turn() !== playerColor) {
      const timer = setTimeout(() => {
        const move = getBotMove(game.fen(), selectedBot);
        if (move) {
          game.move(move);
          setFen(game.fen());
          if (game.inCheck()) playChessSound('check', soundEnabled);
          else if (move.captured) playChessSound('capture', soundEnabled);
          else playChessSound('move', soundEnabled);
        }
      }, 320);
      return () => clearTimeout(timer);
    }
  }, [fen, game, playerColor, selectedBot, resultText, soundEnabled]);

  const handleDrop = (source, target) => {
    if (!game || resultText || game.turn() !== playerColor) return false;
    try {
      const m = game.move({ from: source, to: target, promotion: 'q' });
      if (!m) return false;
      setFen(game.fen());
      if (game.inCheck()) playChessSound('check', soundEnabled);
      else if (m.captured) playChessSound('capture', soundEnabled);
      else playChessSound('move', soundEnabled);
      return true;
    } catch {
      return false;
    }
  };

  if (!game) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <Bot className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Play Campus Bots</h1>
            <p className="text-xs text-zinc-400">Practice anytime against calibrated HBTU AI opponents</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CAMPUS_BOTS.map((bot) => (
            <div key={bot.id} className="glass rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono text-emerald-400">{bot.tier}</span>
                  <h2 className="text-lg font-bold text-white">{bot.name}</h2>
                </div>
                <span className="font-mono font-bold text-sm px-2.5 py-1 rounded-lg bg-surface-950 border border-white/10 text-zinc-200">
                  ~{bot.elo}
                </span>
              </div>
              <p className="text-xs text-zinc-400">{bot.desc}</p>
              {bot.tip && (
                <p className="text-[11px] text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2.5 py-1.5">
                  {bot.tip}
                </p>
              )}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => startBotGame(bot, 'w')}
                  className="py-2 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold"
                >
                  Play White
                </button>
                <button
                  onClick={() => startBotGame(bot, 'random')}
                  className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold"
                >
                  Random
                </button>
                <button
                  onClick={() => startBotGame(bot, 'b')}
                  className="py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-white text-xs font-semibold border border-white/10"
                >
                  Play Black
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const opening = detectOpening(game.history());
  const evalScore = showEval ? evaluateFen(fen) : 0;
  const mat = showEval ? computeMaterial(fen) : { diff: 0 };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <div className="glass rounded-xl px-4 py-3 flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-white">{selectedBot.name} (~{selectedBot.elo})</div>
            <div className="text-xs text-zinc-400">
              {opening || 'Standard Game'}
              {showEval && ` • Eval: ${evalScore > 0 ? `+${evalScore}` : evalScore} • Mat: ${mat.diff > 0 ? `+${mat.diff}` : mat.diff}`}
            </div>
          </div>
          {resultText && (
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {resultText}
            </span>
          )}
        </div>

        <div
          className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl touch-none"
          style={{ filter: pieceStyle.filter }}
        >
          <Chessboard
            position={fen}
            onPieceDrop={handleDrop}
            boardOrientation={flipped ? 'black' : 'white'}
            animationDuration={150}
            customDarkSquareStyle={{ backgroundColor: boardTheme.dark }}
            customLightSquareStyle={{ backgroundColor: boardTheme.light }}
          />
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="glass rounded-2xl p-4 flex flex-wrap gap-2">
          <button
            onClick={() => setFlipped((f) => !f)}
            className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
          >
            <FlipVertical2 className="w-4 h-4 text-emerald-400" /> Flip
          </button>
          <button
            onClick={() => setShowEval((e) => !e)}
            className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200"
          >
            {showEval ? 'Hide Eval' : 'Show Eval'}
          </button>
          <button
            onClick={() => startBotGame(selectedBot, playerColor)}
            className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" /> Restart
          </button>
          <button
            onClick={() => setGame(null)}
            className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 ml-auto"
          >
            <Swords className="w-4 h-4" /> Change Bot
          </button>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Moves</h3>
          <div className="max-h-64 overflow-y-auto grid grid-cols-2 gap-1.5 text-xs font-mono">
            {game.history().map((san, i) => (
              <div key={i} className="px-2.5 py-1.5 rounded bg-surface-950/60 text-zinc-300">
                {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                {san}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
