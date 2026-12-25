import { useEffect, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Swords, Link2, Copy, Check, Flag, Loader2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { formatMs } from '../utils/elo';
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

  useEffect(() => {
    if (!socket) return;

    const onRoomJoined = (room) => {
      setActiveGameRoom(room);
      setQueuing(false);
      setError('');
    };
    const onMatchFound = (room) => {
      setActiveGameRoom(room);
      setQueuing(false);
      setError('');
    };
    const onGameStarted = (room) => setActiveGameRoom(room);
    const onGameState = (room) => setActiveGameRoom(room);
    const onMoveMade = (room) => setActiveGameRoom(room);
    const onClockSync = ({ whiteTimeMs, blackTimeMs }) => {
      setActiveGameRoom((prev) => (prev ? { ...prev, whiteTimeMs, blackTimeMs } : prev));
    };
    const onGameOver = (room) => {
      setActiveGameRoom(room);
      setShowGameOver(true);
      refreshUser();
    };
    const onRoomError = ({ message }) => {
      setError(message);
      setQueuing(false);
    };

    socket.on('room_joined', onRoomJoined);
    socket.on('match_found', onMatchFound);
    socket.on('game_started', onGameStarted);
    socket.on('game_state', onGameState);
    socket.on('move_made', onMoveMade);
    socket.on('clock_sync', onClockSync);
    socket.on('game_over', onGameOver);
    socket.on('room_error', onRoomError);

    return () => {
      socket.off('room_joined', onRoomJoined);
      socket.off('match_found', onMatchFound);
      socket.off('game_started', onGameStarted);
      socket.off('game_state', onGameState);
      socket.off('move_made', onMoveMade);
      socket.off('clock_sync', onClockSync);
      socket.off('game_over', onGameOver);
      socket.off('room_error', onRoomError);
    };
  }, [socket, setActiveGameRoom, refreshUser]);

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

  const handlePieceDrop = (sourceSquare, targetSquare) => {
    if (!activeGameRoom || activeGameRoom.status !== 'active' || !user || !socket) return false;
    const isWhite = activeGameRoom.white?.userId === user.id;
    const isBlack = activeGameRoom.black?.userId === user.id;
    if ((activeGameRoom.turn === 'w' && !isWhite) || (activeGameRoom.turn === 'b' && !isBlack)) {
      return false;
    }
    socket.emit('make_move', {
      roomCode: activeGameRoom.roomCode,
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q',
      userId: user.id,
    });
    return true;
  };

  const copyChallengeLink = () => {
    if (!activeGameRoom) return;
    const url = `${window.location.origin}/?room=${activeGameRoom.roomCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (activeGameRoom) {
    const isBlack = activeGameRoom.black?.userId === user?.id;
    const orientation = isBlack ? 'black' : 'white';
    const topPlayer = isBlack ? activeGameRoom.white : activeGameRoom.black;
    const bottomPlayer = isBlack ? activeGameRoom.black : activeGameRoom.white;
    const topTime = isBlack ? activeGameRoom.whiteTimeMs : activeGameRoom.blackTimeMs;
    const bottomTime = isBlack ? activeGameRoom.blackTimeMs : activeGameRoom.whiteTimeMs;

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
            <div className="font-mono text-xl font-bold px-3 py-1.5 rounded-lg bg-surface-950 border border-white/10 text-zinc-100">
              {formatMs(topTime)}
            </div>
          </div>

          {/* Chessboard */}
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <Chessboard
              position={activeGameRoom.fen}
              onPieceDrop={handlePieceDrop}
              boardOrientation={orientation}
            />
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
            <div className="font-mono text-xl font-bold px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              {formatMs(bottomTime)}
            </div>
          </div>
        </div>

        {/* Right Panel: Room Info & Moves */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-zinc-400">Room Code</span>
                <div className="text-xl font-mono font-bold text-white">{activeGameRoom.roomCode}</div>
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

            {activeGameRoom.status === 'active' && (
              <button
                onClick={() => socket.emit('resign', { roomCode: activeGameRoom.roomCode, userId: user.id })}
                className="w-full py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <Flag className="w-4 h-4" />
                Resign Game
              </button>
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

          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Move List</h3>
            <div className="max-h-64 overflow-y-auto grid grid-cols-2 gap-1.5 text-xs font-mono">
              {(activeGameRoom.history || []).map((m, idx) => (
                <div key={idx} className="px-2.5 py-1.5 rounded bg-surface-950/60 text-zinc-300">
                  {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}. ` : ''}
                  {m.san}
                </div>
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
          Server-validated real-time chess. Start at 500 Elo, challenge hostel mates, and climb the campus leaderboard.
        </p>
      </div>

      {error && (
        <div className="max-w-md mx-auto p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm text-center">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Match Card */}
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

        {/* Challenge a Friend / Custom Room */}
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
