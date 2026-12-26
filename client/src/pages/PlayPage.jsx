import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import {
  Swords,
  Link2,
  Copy,
  Check,
  Flag,
  Loader2,
  Users,
  FlipVertical2,
  Volume2,
  VolumeX,
  Palette,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatMs } from '../utils/elo';
import { BOARD_THEMES, PIECE_STYLES, getSavedBoardTheme, getSavedPieceStyle } from '../utils/boardThemes';
import { playChessSound } from '../utils/chessSounds';
import { detectOpening } from '../utils/openings';
import GameOverModal from '../components/GameOverModal';

const TIME_CONTROLS = [
  { id: '1+0', label: 'Bullet', desc: '1 min' },
  { id: '3+2', label: 'Blitz', desc: '3 min + 2s' },
  { id: '10+0', label: 'Rapid', desc: '10 min' },
];

export default function PlayPage({ onOpenAuth, initialRoomCode, activeGameRoom, setActiveGameRoom }) {
  const { user, refreshUser } = useAuth();
  const { socket } = useSocket();
  const [selectedTc, setSelectedTc] = useState('3+2');
  const [joinCode, setJoinCode] = useState(initialRoomCode || '');
  const [queuing, setQueuing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [showGameOver, setShowGameOver] = useState(false);
  const [drawOffered, setDrawOffered] = useState(false);
  const [liveGames, setLiveGames] = useState([]);

  // Pro Board Controls
  const [boardFlipped, setBoardFlipped] = useState(false);
  const [boardTheme, setBoardTheme] = useState(getSavedBoardTheme);
  const [pieceStyle, setPieceStyle] = useState(getSavedPieceStyle);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('cc_sound') !== 'false');
  const [reactionToast, setReactionToast] = useState(null);

  // Click-to-move, Legal Moves, Multi-Premove Queue (up to 3), Right-Click Highlights, Promotion, PGN Review
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [premoveQueue, setPremoveQueue] = useState([]); // [{ from, to }]
  const [rightClickedSquares, setRightClickedSquares] = useState({});
  const [pendingPromotion, setPendingPromotion] = useState(null); // { from, to }
  const [reviewStep, setReviewStep] = useState(null); // null = live, number = historical index

  const premoveQueueRef = useRef(premoveQueue);
  premoveQueueRef.current = premoveQueue;

  const isMyTurn = useCallback(
    (room) => {
      if (!room || room.status !== 'active' || !user) return false;
      const isWhite = room.white?.userId === user.id;
      const isBlack = room.black?.userId === user.id;
      return (room.turn === 'w' && isWhite) || (room.turn === 'b' && isBlack);
    },
    [user]
  );

  const isPlayerInGame = useCallback(
    (room) => {
      if (!room || !user) return false;
      return room.white?.userId === user.id || room.black?.userId === user.id;
    },
    [user]
  );

  const emitMove = useCallback(
    (roomCode, from, to, promotion = 'q') => {
      if (!socket || !user) return;
      socket.emit('make_move', { roomCode, from, to, promotion, userId: user.id });
    },
    [socket, user]
  );

  useEffect(() => {
    if (!socket) return;

    const onRoomJoined = (room) => {
      setActiveGameRoom(room);
      setQueuing(false);
      setError('');
      setReviewStep(null);
      setPremoveQueue([]);
      setSelectedSquare(null);
    };
    const onMatchFound = (room) => {
      setActiveGameRoom(room);
      setQueuing(false);
      setError('');
      setReviewStep(null);
      setPremoveQueue([]);
      setSelectedSquare(null);
    };
    const onGameStarted = (room) => setActiveGameRoom(room);
    const onGameState = (room) => setActiveGameRoom(room);

    const onMoveMade = (payload) => {
      setActiveGameRoom(payload);
      setSelectedSquare(null);

      // Sound effect
      const c = new Chess(payload.fen);
      if (c.inCheck()) playChessSound('check', soundEnabled);
      else if (payload.move?.captured) playChessSound('capture', soundEnabled);
      else if (payload.move?.san === 'O-O' || payload.move?.san === 'O-O-O') playChessSound('castle', soundEnabled);
      else playChessSound('move', soundEnabled);

      // Execute next queued premove if it's now our turn
      const queue = premoveQueueRef.current;
      if (queue.length > 0 && isMyTurn(payload)) {
        const [nextMove, ...rest] = queue;
        setPremoveQueue(rest);
        try {
          const checkChess = new Chess(payload.fen);
          const testMove = checkChess.move({ from: nextMove.from, to: nextMove.to, promotion: 'q' });
          if (testMove) {
            emitMove(payload.roomCode, nextMove.from, nextMove.to, 'q');
          } else {
            setPremoveQueue([]);
          }
        } catch {
          setPremoveQueue([]);
        }
      }
    };

    const onClockSync = ({ whiteTimeMs, blackTimeMs }) => {
      setActiveGameRoom((prev) => (prev ? { ...prev, whiteTimeMs, blackTimeMs } : prev));
    };

    const onGameOver = (room) => {
      setActiveGameRoom(room);
      setShowGameOver(true);
      setPremoveQueue([]);
      playChessSound('gameOver', soundEnabled);
      refreshUser();
    };

    const onRoomError = ({ message }) => {
      setError(message);
      setQueuing(false);
    };
    const onDrawOffered = () => setDrawOffered(true);
    const onRematchCreated = ({ roomCode }) => {
      if (user) socket.emit('join_room', { roomCode, user });
    };
    const onReactionReceived = ({ username, text }) => {
      setReactionToast(`${username}: ${text}`);
      setTimeout(() => setReactionToast(null), 3000);
    };

    socket.on('room_joined', onRoomJoined);
    socket.on('match_found', onMatchFound);
    socket.on('game_started', onGameStarted);
    socket.on('game_state', onGameState);
    socket.on('move_made', onMoveMade);
    socket.on('clock_sync', onClockSync);
    socket.on('game_over', onGameOver);
    socket.on('room_error', onRoomError);
    socket.on('draw_offered', onDrawOffered);
    socket.on('rematch_created', onRematchCreated);
    socket.on('reaction_received', onReactionReceived);

    return () => {
      socket.off('room_joined', onRoomJoined);
      socket.off('match_found', onMatchFound);
      socket.off('game_started', onGameStarted);
      socket.off('game_state', onGameState);
      socket.off('move_made', onMoveMade);
      socket.off('clock_sync', onClockSync);
      socket.off('game_over', onGameOver);
      socket.off('room_error', onRoomError);
      socket.off('draw_offered', onDrawOffered);
      socket.off('rematch_created', onRematchCreated);
      socket.off('reaction_received', onReactionReceived);
    };
  }, [socket, setActiveGameRoom, refreshUser, soundEnabled, isMyTurn, emitMove, user]);

  // Fair-play visibilitychange signal during active rated games
  useEffect(() => {
    if (!activeGameRoom || activeGameRoom.status !== 'active' || !socket || !user) return;
    const onVis = () => {
      if (document.hidden) {
        socket.emit('fairplay:signal', {
          roomCode: activeGameRoom.roomCode,
          userId: user.id,
          type: 'tab_hidden',
        });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [activeGameRoom, socket, user]);

  // Keyboard shortcut 'F' to flip board
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key.toLowerCase() === 'f' && activeGameRoom) {
        setBoardFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeGameRoom]);

  const requireAuth = () => {
    if (!user) {
      onOpenAuth();
      return false;
    }
    return true;
  };

  const handleQuickMatch = () => {
    if (!requireAuth() || !socket) return;
    setQueuing(true);
    socket.emit('quick_match', { user, timeControl: selectedTc });
  };

  const handleCancelQueue = () => {
    if (!socket || !user) return;
    socket.emit('cancel_queue', { userId: user.id });
    setQueuing(false);
  };

  const handleCreateRoom = () => {
    if (!requireAuth() || !socket) return;
    socket.emit('create_room', { user, timeControl: selectedTc });
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!requireAuth() || !socket || !joinCode.trim()) return;
    socket.emit('join_room', { roomCode: joinCode.trim().toUpperCase(), user });
  };

  // Compute PGN review FENs
  const reviewPositions = useMemo(() => {
    if (!activeGameRoom?.history) return [new Chess().fen()];
    const c = new Chess();
    const fens = [c.fen()];
    for (const m of activeGameRoom.history) {
      c.move(m.san);
      fens.push(c.fen());
    }
    return fens;
  }, [activeGameRoom?.history]);

  const displayedFen =
    reviewStep !== null && reviewPositions[reviewStep]
      ? reviewPositions[reviewStep]
      : activeGameRoom?.fen;

  // Attempt move or premove
  const attemptMoveOrPremove = (from, to) => {
    if (!activeGameRoom || activeGameRoom.status !== 'active' || !isPlayerInGame(activeGameRoom)) {
      return false;
    }
    if (reviewStep !== null) {
      setReviewStep(null); // Snap back to live
    }

    if (!isMyTurn(activeGameRoom)) {
      // Queue up to 3 sequential premoves
      setPremoveQueue((q) => (q.length < 3 ? [...q, { from, to }] : q));
      setSelectedSquare(null);
      return true;
    }

    const c = new Chess(activeGameRoom.fen);
    const piece = c.get(from);
    const isPromotion =
      piece?.type === 'p' &&
      ((piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1'));

    if (isPromotion) {
      // Verify legal before showing promotion modal
      const legal = c.moves({ square: from, verbose: true }).some((m) => m.to === to);
      if (!legal) return false;
      setPendingPromotion({ from, to });
      setSelectedSquare(null);
      return true;
    }

    try {
      const move = c.move({ from, to });
      if (!move) return false;
      emitMove(activeGameRoom.roomCode, from, to, 'q');
      setSelectedSquare(null);
      return true;
    } catch {
      return false;
    }
  };

  const handleSquareClick = (square) => {
    setRightClickedSquares({});
    if (!activeGameRoom || activeGameRoom.status !== 'active' || !isPlayerInGame(activeGameRoom)) return;
    if (reviewStep !== null) setReviewStep(null);

    if (premoveQueue.length > 0 && !selectedSquare) {
      setPremoveQueue([]);
    }

    if (selectedSquare === square) {
      setSelectedSquare(null);
      return;
    }

    if (selectedSquare) {
      const moved = attemptMoveOrPremove(selectedSquare, square);
      if (moved) return;
    }

    // Select own piece
    const c = new Chess(activeGameRoom.fen);
    const piece = c.get(square);
    const myColor = activeGameRoom.white?.userId === user?.id ? 'w' : 'b';
    if (piece && piece.color === myColor) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  };

  const handleSquareRightClick = (square) => {
    if (premoveQueue.length > 0) {
      setPremoveQueue([]);
      setSelectedSquare(null);
      return;
    }
    setRightClickedSquares((prev) => ({
      ...prev,
      [square]: prev[square] ? undefined : { backgroundColor: 'rgba(239, 68, 68, 0.45)' },
    }));
    setSelectedSquare(null);
  };

  // Custom square styles: last move, legal moves, check, selected, premove
  const customSquareStyles = useMemo(() => {
    const styles = {};
    if (!activeGameRoom) return styles;

    const history = activeGameRoom.history || [];
    if (history.length > 0 && reviewStep === null) {
      const last = history[history.length - 1];
      styles[last.from] = { backgroundColor: 'rgba(250, 204, 21, 0.25)' };
      styles[last.to] = { backgroundColor: 'rgba(250, 204, 21, 0.35)' };
    }

    if (selectedSquare) {
      styles[selectedSquare] = { backgroundColor: 'rgba(16, 185, 129, 0.4)' };
      if (isMyTurn(activeGameRoom)) {
        const c = new Chess(activeGameRoom.fen);
        const moves = c.moves({ square: selectedSquare, verbose: true });
        for (const m of moves) {
          const targetPiece = c.get(m.to);
          styles[m.to] = targetPiece
            ? {
                background:
                  'radial-gradient(circle, transparent 60%, rgba(16, 185, 129, 0.55) 62%, rgba(16, 185, 129, 0.55) 75%, transparent 77%)',
              }
            : {
                background: 'radial-gradient(circle, rgba(16, 185, 129, 0.5) 22%, transparent 25%)',
              };
        }
      }
    }

    for (const pm of premoveQueue) {
      styles[pm.from] = { backgroundColor: 'rgba(244, 63, 94, 0.4)' };
      styles[pm.to] = { backgroundColor: 'rgba(244, 63, 94, 0.5)' };
    }

    for (const [sq, st] of Object.entries(rightClickedSquares)) {
      if (st) styles[sq] = st;
    }

    // King in check red radial glow
    try {
      const c = new Chess(displayedFen || activeGameRoom.fen);
      if (c.inCheck()) {
        const board = c.board();
        const turnColor = c.turn();
        for (let r = 0; r < 8; r++) {
          for (let col = 0; col < 8; col++) {
            const sq = board[r][col];
            if (sq && sq.type === 'k' && sq.color === turnColor) {
              const file = 'abcdefgh'[col];
              const rank = 8 - r;
              styles[`${file}${rank}`] = {
                background: 'radial-gradient(circle, rgba(239, 68, 68, 0.85) 0%, rgba(239, 68, 68, 0) 75%)',
              };
            }
          }
        }
      }
    } catch {
      // ignore
    }

    return styles;
  }, [activeGameRoom, selectedSquare, premoveQueue, rightClickedSquares, displayedFen, reviewStep, isMyTurn]);

  const copyChallengeLink = () => {
    if (!activeGameRoom) return;
    const url = `${window.location.origin}/?room=${activeGameRoom.roomCode}`;
    try {
      navigator.clipboard?.writeText(url);
    } catch {
      // Fallback for WebViews without clipboard API
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (activeGameRoom) {
    const isBlack = activeGameRoom.black?.userId === user?.id;
    const defaultOrientation = isBlack ? 'black' : 'white';
    const orientation = boardFlipped
      ? defaultOrientation === 'white'
        ? 'black'
        : 'white'
      : defaultOrientation;

    const showTopWhite = orientation === 'black';
    const topPlayer = showTopWhite ? activeGameRoom.white : activeGameRoom.black;
    const bottomPlayer = showTopWhite ? activeGameRoom.black : activeGameRoom.white;
    const topTime = showTopWhite ? activeGameRoom.whiteTimeMs : activeGameRoom.blackTimeMs;
    const bottomTime = showTopWhite ? activeGameRoom.blackTimeMs : activeGameRoom.whiteTimeMs;

    return (
      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {/* Top Player Bar */}
          <div className="glass rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">
                {topPlayer ? `${topPlayer.name} (${topPlayer.elo})` : 'Waiting for opponent...'}
              </div>
              <div className="text-xs text-zinc-400">
                {topPlayer ? `@${topPlayer.username}` : `Room: ${activeGameRoom.roomCode}`}
              </div>
            </div>
            <div
              className={`font-mono text-xl font-bold px-3 py-1.5 rounded-lg border ${
                topTime < 30000
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  : 'bg-surface-950 border-white/10 text-zinc-100'
              }`}
            >
              {formatMs(topTime ?? 180000)}
            </div>
          </div>

          {/* Chessboard */}
          <div
            className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl touch-none"
            style={{ filter: pieceStyle.filter }}
          >
            {reactionToast && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-surface-950/90 border border-emerald-500/40 text-xs font-semibold text-emerald-300 shadow-lg">
                {reactionToast}
              </div>
            )}
            <Chessboard
              position={displayedFen}
              onPieceDrop={(source, target) => attemptMoveOrPremove(source, target)}
              onSquareClick={handleSquareClick}
              onSquareRightClick={handleSquareRightClick}
              boardOrientation={orientation}
              animationDuration={150}
              areArrowsAllowed={true}
              customSquareStyles={customSquareStyles}
              customDarkSquareStyle={{ backgroundColor: boardTheme.dark }}
              customLightSquareStyle={{ backgroundColor: boardTheme.light }}
            />

            {/* Pawn Promotion Picker Modal */}
            {pendingPromotion && (
              <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                <div className="glass rounded-2xl p-4 flex items-center gap-3 shadow-2xl">
                  {[
                    { code: 'q', label: '♛ Queen' },
                    { code: 'r', label: '♜ Rook' },
                    { code: 'b', label: '♝ Bishop' },
                    { code: 'n', label: '♞ Knight' },
                  ].map((p) => (
                    <button
                      key={p.code}
                      onClick={() => {
                        emitMove(activeGameRoom.roomCode, pendingPromotion.from, pendingPromotion.to, p.code);
                        setPendingPromotion(null);
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-surface-800 hover:bg-emerald-500 hover:text-zinc-950 text-white text-sm font-semibold transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Player Bar */}
          <div className="glass rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white">
                {bottomPlayer ? `${bottomPlayer.name} (${bottomPlayer.elo})` : 'You'}
              </div>
              <div className="text-xs text-zinc-400">
                {bottomPlayer ? `@${bottomPlayer.username}` : ''}
              </div>
            </div>
            <div
              className={`font-mono text-xl font-bold px-3 py-1.5 rounded-lg border ${
                bottomTime < 30000
                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}
            >
              {formatMs(bottomTime ?? 180000)}
            </div>
          </div>
        </div>

        {/* Right Panel: Board Controls, Room Info & PGN Moves */}
        <div className="lg:col-span-5 space-y-4">
          {/* Board Controls */}
          <div className="glass rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 relative">
            <button
              onClick={() => setBoardFlipped((f) => !f)}
              title="Flip Board (Shortcut: F)"
              className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
            >
              <FlipVertical2 className="w-4 h-4 text-emerald-400" />
              Flip (F)
            </button>

            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                localStorage.setItem('cc_sound', String(next));
              }}
              className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-zinc-400" />}
              {soundEnabled ? 'Sound On' : 'Muted'}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowThemeMenu((s) => !s)}
                className="px-3 py-2 rounded-xl bg-surface-800 hover:bg-surface-700 text-xs font-medium text-zinc-200 flex items-center gap-1.5"
              >
                <Palette className="w-4 h-4 text-purple-400" />
                {boardTheme.name}
              </button>
              {showThemeMenu && (
                <div className="absolute right-0 mt-2 w-48 glass rounded-xl p-1.5 z-30 shadow-2xl space-y-1">
                  {BOARD_THEMES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setBoardTheme(t);
                        localStorage.setItem('cc_board_theme', t.id);
                        setShowThemeMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between ${
                        boardTheme.id === t.id ? 'bg-emerald-500/20 text-emerald-300' : 'text-zinc-300 hover:bg-white/5'
                      }`}
                    >
                      <span>{t.name}</span>
                      <span className="flex gap-0.5">
                        <span className="w-3 h-3 rounded-xs" style={{ backgroundColor: t.light }} />
                        <span className="w-3 h-3 rounded-xs" style={{ backgroundColor: t.dark }} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-zinc-400">Room Code</span>
                <div className="text-xl font-mono font-bold text-white">{activeGameRoom.roomCode}</div>
                {detectOpening(activeGameRoom.history || []) && (
                  <div className="text-xs text-emerald-400 mt-0.5">
                    {detectOpening(activeGameRoom.history || [])}
                  </div>
                )}
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {activeGameRoom.timeControl}
              </span>
            </div>

            {activeGameRoom.status === 'waiting' && (
              <button
                onClick={copyChallengeLink}
                className="w-full py-2.5 px-4 rounded-xl bg-surface-800 hover:bg-surface-700 border border-white/10 text-sm font-medium text-white flex items-center justify-center gap-2 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Link2 className="w-4 h-4" />}
                {copied ? 'Challenge Link Copied!' : 'Copy Challenge Link'}
              </button>
            )}

            {premoveQueue.length > 0 && (
              <button
                onClick={() => setPremoveQueue([])}
                className="w-full py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold"
              >
                Cancel Premoves ({premoveQueue.length})
              </button>
            )}

            {drawOffered && activeGameRoom.status === 'active' && (
              <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-2">
                <span className="text-xs text-amber-200 font-medium">Opponent offered a draw</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      socket.emit('accept_draw', { roomCode: activeGameRoom.roomCode });
                      setDrawOffered(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-semibold"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => setDrawOffered(false)}
                    className="px-2.5 py-1 rounded-lg bg-surface-800 text-zinc-300 text-xs"
                  >
                    Decline
                  </button>
                </div>
              </div>
            )}

            {activeGameRoom.status === 'active' && isPlayerInGame(activeGameRoom) && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => socket.emit('offer_draw', { roomCode: activeGameRoom.roomCode, userId: user.id })}
                  className="py-2.5 rounded-xl bg-surface-800 hover:bg-surface-700 border border-white/10 text-zinc-200 text-xs font-medium transition-colors"
                >
                  Offer Draw
                </button>
                <button
                  onClick={() => socket.emit('resign', { roomCode: activeGameRoom.roomCode, userId: user.id })}
                  className="py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Resign
                </button>
              </div>
            )}

            {activeGameRoom.status === 'active' && isPlayerInGame(activeGameRoom) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['Good luck!', 'Nice move!', 'Oops!', 'GG', 'Rematch?'].map((txt) => (
                  <button
                    key={txt}
                    onClick={() =>
                      socket.emit('quick_reaction', {
                        roomCode: activeGameRoom.roomCode,
                        userId: user.id,
                        username: user.username,
                        text: txt,
                      })
                    }
                    className="px-2.5 py-1 rounded-full bg-surface-800 hover:bg-surface-700 text-[11px] text-zinc-300 border border-white/10"
                  >
                    {txt}
                  </button>
                ))}
              </div>
            )}

            {activeGameRoom.status === 'completed' && (
              <button
                onClick={() => setActiveGameRoom(null)}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm"
              >
                Back to Lobby
              </button>
            )}
          </div>

          {/* PGN Move History + Review Controls */}
          <div className="glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Move List</h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setReviewStep(0)}
                  className="p-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-zinc-300"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    setReviewStep((s) =>
                      s === null ? Math.max(0, reviewPositions.length - 2) : Math.max(0, s - 1)
                    )
                  }
                  className="p-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-zinc-300"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    setReviewStep((s) => {
                      if (s === null) return null;
                      return s + 1 >= reviewPositions.length - 1 ? null : s + 1;
                    })
                  }
                  className="p-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-zinc-300"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setReviewStep(null)}
                  className="p-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-zinc-300"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto grid grid-cols-2 gap-1.5 text-xs font-mono">
              {(activeGameRoom.history || []).map((m, idx) => (
                <button
                  key={idx}
                  onClick={() => setReviewStep(idx + 1)}
                  className={`text-left px-2.5 py-1.5 rounded transition-colors ${
                    reviewStep === idx + 1
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-surface-950/60 text-zinc-300 hover:bg-surface-800'
                  }`}
                >
                  {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ''}
                  {m.san}
                </button>
              ))}
              {(!activeGameRoom.history || activeGameRoom.history.length === 0) && (
                <p className="col-span-2 text-zinc-500 text-xs">Game moves will appear here...</p>
              )}
            </div>
          </div>
        </div>

        {showGameOver && (
          <GameOverModal
            game={activeGameRoom}
            userId={user?.id}
            onClose={() => setShowGameOver(false)}
            onRematch={() => {
              setShowGameOver(false);
              if (socket && user) {
                socket.emit('rematch', { roomCode: activeGameRoom.roomCode, user });
              }
            }}
            onNewGame={() => {
              setShowGameOver(false);
              setActiveGameRoom(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Play Chess at <span className="text-emerald-400">HBTU Kanpur</span>
        </h1>
        <p className="text-zinc-400 text-sm max-w-xl mx-auto">
          Server-validated real-time chess with premoves, custom board themes, and synced clocks.
        </p>
      </div>

      {error && (
        <div className="max-w-md mx-auto p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Swords className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Quick Match</h2>
              <p className="text-xs text-zinc-400">Auto-pair with an online campus player</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {TIME_CONTROLS.map((tc) => (
              <button
                key={tc.id}
                onClick={() => setSelectedTc(tc.id)}
                className={`p-3 rounded-xl border text-center transition-all ${
                  selectedTc === tc.id
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                    : 'bg-surface-950/60 border-white/10 text-zinc-400 hover:border-white/20'
                }`}
              >
                <div className="font-mono font-bold text-base">{tc.id}</div>
                <div className="text-[11px] mt-0.5">{tc.label}</div>
              </button>
            ))}
          </div>

          {queuing ? (
            <button
              onClick={handleCancelQueue}
              className="w-full py-3 rounded-xl bg-surface-800 hover:bg-surface-700 text-zinc-200 font-semibold text-sm flex items-center justify-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              Searching for opponent... (Cancel)
            </button>
          ) : (
            <button
              onClick={handleQuickMatch}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition-colors shadow-lg shadow-emerald-500/20"
            >
              Find Match ({selectedTc})
            </button>
          )}
        </div>

        <div className="glass rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Challenge a Friend</h2>
              <p className="text-xs text-zinc-400">Create a private room or join by code</p>
            </div>
          </div>

          <button
            onClick={handleCreateRoom}
            className="w-full py-3 rounded-xl bg-surface-800 hover:bg-surface-700 border border-white/10 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Copy className="w-4 h-4 text-blue-400" />
            Create Private Room ({selectedTc})
          </button>

          <form onSubmit={handleJoinRoom} className="flex gap-2">
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Enter Room Code (e.g. A1B2C3)"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface-950 border border-white/10 text-sm text-white font-mono uppercase focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-zinc-950 font-semibold text-sm transition-colors"
            >
              Join
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
