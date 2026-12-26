import { Chess } from 'chess.js';
import { repo } from '../store/repository.js';
import { computeMatchElo } from './elo.js';
import { DYNAMIC_TAGS } from './tags.js';

const rooms = new Map(); // roomCode -> roomState
const quickMatchQueues = new Map(); // timeControl -> [{ socket, user }]
const tournamentQueues = new Map(); // tournamentId -> [{ socket, user }]

export function getLiveGames() {
  const active = [];
  for (const r of rooms.values()) {
    if (r.status === 'active' && r.white && r.black) {
      active.push({
        roomCode: r.roomCode,
        timeControl: r.timeControl,
        whiteName: r.white.name,
        whiteElo: r.white.elo,
        blackName: r.black.name,
        blackElo: r.black.elo,
      });
    }
  }
  return active;
}

function parseTimeControl(tc) {
  const [mins, inc] = (tc || '3+2').split('+').map(Number);
  return {
    initialMs: (mins || 3) * 60 * 1000,
    incrementMs: (inc || 0) * 1000,
  };
}

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function createRoom({ timeControl = '3+2', tournamentId = null }) {
  const roomCode = generateRoomCode();
  const { initialMs, incrementMs } = parseTimeControl(timeControl);
  const room = {
    roomCode,
    chess: new Chess(),
    timeControl,
    initialMs,
    incrementMs,
    white: null, // { userId, username, name, elo, socketId, connected }
    black: null,
    whiteTimeMs: initialMs,
    blackTimeMs: initialMs,
    lastMoveAt: null,
    status: 'waiting', // waiting, active, completed
    result: null,
    resultReason: null,
    tournamentId,
    timerInterval: null,
    abortTimeout: null,
    disconnectTimers: {},
  };
  rooms.set(roomCode, room);
  return room;
}

function serializeRoom(room) {
  return {
    roomCode: room.roomCode,
    fen: room.chess.fen(),
    pgn: room.chess.pgn(),
    turn: room.chess.turn(),
    timeControl: room.timeControl,
    white: room.white
      ? {
          userId: room.white.userId,
          username: room.white.username,
          name: room.white.name,
          elo: room.white.elo,
          connected: room.white.connected,
        }
      : null,
    black: room.black
      ? {
          userId: room.black.userId,
          username: room.black.username,
          name: room.black.name,
          elo: room.black.elo,
          connected: room.black.connected,
        }
      : null,
    whiteTimeMs: room.whiteTimeMs,
    blackTimeMs: room.blackTimeMs,
    status: room.status,
    result: room.result,
    resultReason: room.resultReason,
    tournamentId: room.tournamentId,
    history: room.chess.history({ verbose: true }),
  };
}

function endGame(io, room, result, resultReason) {
  if (room.status === 'completed') return;
  room.status = 'completed';
  room.result = result;
  room.resultReason = resultReason;
  if (room.timerInterval) {
    clearInterval(room.timerInterval);
    room.timerInterval = null;
  }

  let eloSummary = null;

  if (room.white && room.black) {
    const whiteUser = repo.getUserById(room.white.userId);
    const blackUser = repo.getUserById(room.black.userId);

    if (whiteUser && blackUser) {
      const whiteEloBefore = whiteUser.elo;
      const blackEloBefore = blackUser.elo;
      const { whiteDelta, blackDelta, newWhiteElo, newBlackElo } = computeMatchElo(
        whiteUser.elo,
        blackUser.elo,
        whiteUser.gamesPlayed,
        blackUser.gamesPlayed,
        result
      );

      whiteUser.elo = newWhiteElo;
      whiteUser.peakElo = Math.max(whiteUser.peakElo, newWhiteElo);
      whiteUser.gamesPlayed += 1;

      blackUser.elo = newBlackElo;
      blackUser.peakElo = Math.max(blackUser.peakElo, newBlackElo);
      blackUser.gamesPlayed += 1;

      if (result === '1-0') {
        whiteUser.wins += 1;
        whiteUser.winStreak += 1;
        whiteUser.bestStreak = Math.max(whiteUser.bestStreak, whiteUser.winStreak);
        blackUser.losses += 1;
        blackUser.winStreak = 0;

        if (blackEloBefore - whiteEloBefore >= 200 && !whiteUser.tags.includes(DYNAMIC_TAGS.GIANT_KILLER)) {
          whiteUser.tags.push(DYNAMIC_TAGS.GIANT_KILLER);
        }
      } else if (result === '0-1') {
        blackUser.wins += 1;
        blackUser.winStreak += 1;
        blackUser.bestStreak = Math.max(blackUser.bestStreak, blackUser.winStreak);
        whiteUser.losses += 1;
        whiteUser.winStreak = 0;

        if (whiteEloBefore - blackEloBefore >= 200 && !blackUser.tags.includes(DYNAMIC_TAGS.GIANT_KILLER)) {
          blackUser.tags.push(DYNAMIC_TAGS.GIANT_KILLER);
        }
      } else {
        whiteUser.draws += 1;
        blackUser.draws += 1;
        whiteUser.winStreak = 0;
        blackUser.winStreak = 0;
      }

      repo.recomputeAllTags();

      if (room.tournamentId) {
        repo.recordTournamentResult(room.tournamentId, whiteUser.id, blackUser.id, result);
      }

      repo.saveCompletedGame({
        id: `g-${Date.now()}`,
        roomCode: room.roomCode,
        whiteId: whiteUser.id,
        blackId: blackUser.id,
        timeControl: room.timeControl,
        fen: room.chess.fen(),
        pgn: room.chess.pgn(),
        status: 'completed',
        result,
        resultReason,
        whiteEloBefore,
        blackEloBefore,
        whiteEloDelta: whiteDelta,
        blackEloDelta: blackDelta,
        tournamentId: room.tournamentId,
        createdAt: new Date().toISOString(),
        endedAt: new Date().toISOString(),
      });

      eloSummary = {
        whiteDelta,
        blackDelta,
        newWhiteElo,
        newBlackElo,
      };
    }
  }

  io.to(room.roomCode).emit('game_over', {
    ...serializeRoom(room),
    eloSummary,
  });
}

function startClock(io, room) {
  if (room.timerInterval) clearInterval(room.timerInterval);
  room.lastMoveAt = Date.now();

  // Auto-abort if Move 1 is not played within 20 seconds
  if (room.abortTimeout) clearTimeout(room.abortTimeout);
  room.abortTimeout = setTimeout(() => {
    if (room.status === 'active' && room.chess.history().length === 0) {
      room.status = 'aborted';
      if (room.timerInterval) clearInterval(room.timerInterval);
      io.to(room.roomCode).emit('game_over', {
        ...serializeRoom(room),
        result: '*',
        resultReason: 'aborted (no move 1)',
        eloSummary: null,
      });
    }
  }, 20000);

  room.timerInterval = setInterval(() => {
    if (room.status !== 'active') return;
    const now = Date.now();
    const elapsed = now - room.lastMoveAt;
    room.lastMoveAt = now;

    if (room.chess.turn() === 'w') {
      room.whiteTimeMs = Math.max(0, room.whiteTimeMs - elapsed);
      if (room.whiteTimeMs === 0) {
        endGame(io, room, '0-1', 'timeout');
        return;
      }
    } else {
      room.blackTimeMs = Math.max(0, room.blackTimeMs - elapsed);
      if (room.blackTimeMs === 0) {
        endGame(io, room, '1-0', 'timeout');
        return;
      }
    }

    io.to(room.roomCode).emit('clock_sync', {
      whiteTimeMs: room.whiteTimeMs,
      blackTimeMs: room.blackTimeMs,
    });
  }, 500);
}

export function initSocketManager(io) {
  // Periodically check tournament expirations
  setInterval(() => {
    repo.finalizeExpiredTournaments();
  }, 15000);

  io.on('connection', (socket) => {
    socket.on('create_room', ({ user, timeControl = '3+2' }) => {
      const room = createRoom({ timeControl });
      room.white = {
        userId: user.id,
        username: user.username,
        name: user.name,
        elo: user.elo,
        socketId: socket.id,
        connected: true,
      };
      socket.join(room.roomCode);
      socket.emit('room_joined', serializeRoom(room));
    });

    socket.on('join_room', ({ roomCode, user }) => {
      const code = roomCode?.toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        socket.emit('room_error', { message: 'Room not found or expired' });
        return;
      }

      // Reconnect check
      if (room.white?.userId === user.id) {
        room.white.socketId = socket.id;
        room.white.connected = true;
        if (room.disconnectTimers?.w) {
          clearTimeout(room.disconnectTimers.w);
          delete room.disconnectTimers.w;
        }
        socket.join(code);
        socket.emit('room_joined', serializeRoom(room));
        io.to(code).emit('game_state', serializeRoom(room));
        return;
      }
      if (room.black?.userId === user.id) {
        room.black.socketId = socket.id;
        room.black.connected = true;
        if (room.disconnectTimers?.b) {
          clearTimeout(room.disconnectTimers.b);
          delete room.disconnectTimers.b;
        }
        socket.join(code);
        socket.emit('room_joined', serializeRoom(room));
        io.to(code).emit('game_state', serializeRoom(room));
        return;
      }

      if (!room.black && room.status === 'waiting') {
        room.black = {
          userId: user.id,
          username: user.username,
          name: user.name,
          elo: user.elo,
          socketId: socket.id,
          connected: true,
        };
        room.status = 'active';
        socket.join(code);
        socket.emit('room_joined', serializeRoom(room));
        io.to(code).emit('game_started', serializeRoom(room));
        startClock(io, room);
      } else {
        // Spectator
        socket.join(code);
        socket.emit('room_joined', serializeRoom(room));
      }
    });

    socket.on('quick_match', ({ user, timeControl = '3+2' }) => {
      if (!quickMatchQueues.has(timeControl)) {
        quickMatchQueues.set(timeControl, []);
      }
      const queue = quickMatchQueues.get(timeControl);

      // Remove if already in queue
      const existingIdx = queue.findIndex((q) => q.user.id === user.id);
      if (existingIdx !== -1) queue.splice(existingIdx, 1);

      if (queue.length > 0) {
        const opponent = queue.shift();
        const room = createRoom({ timeControl });
        room.white = {
          userId: opponent.user.id,
          username: opponent.user.username,
          name: opponent.user.name,
          elo: opponent.user.elo,
          socketId: opponent.socket.id,
          connected: true,
        };
        room.black = {
          userId: user.id,
          username: user.username,
          name: user.name,
          elo: user.elo,
          socketId: socket.id,
          connected: true,
        };
        room.status = 'active';

        opponent.socket.join(room.roomCode);
        socket.join(room.roomCode);

        io.to(room.roomCode).emit('match_found', serializeRoom(room));
        startClock(io, room);
      } else {
        queue.push({ socket, user });
        socket.emit('queue_joined', { timeControl });
      }
    });

    socket.on('cancel_queue', ({ userId }) => {
      for (const queue of quickMatchQueues.values()) {
        const idx = queue.findIndex((q) => q.user.id === userId);
        if (idx !== -1) queue.splice(idx, 1);
      }
      for (const queue of tournamentQueues.values()) {
        const idx = queue.findIndex((q) => q.user.id === userId);
        if (idx !== -1) queue.splice(idx, 1);
      }
    });

    socket.on('tournament_queue', ({ tournamentId, user }) => {
      const t = repo.getTournamentById(tournamentId);
      if (!t || t.status !== 'active') {
        socket.emit('room_error', { message: 'Tournament is not active' });
        return;
      }
      repo.joinTournament(tournamentId, user.id);

      if (!tournamentQueues.has(tournamentId)) {
        tournamentQueues.set(tournamentId, []);
      }
      const queue = tournamentQueues.get(tournamentId);
      const existingIdx = queue.findIndex((q) => q.user.id === user.id);
      if (existingIdx !== -1) queue.splice(existingIdx, 1);

      if (queue.length > 0) {
        const opponent = queue.shift();
        const room = createRoom({ timeControl: t.timeControl, tournamentId });
        room.white = {
          userId: opponent.user.id,
          username: opponent.user.username,
          name: opponent.user.name,
          elo: opponent.user.elo,
          socketId: opponent.socket.id,
          connected: true,
        };
        room.black = {
          userId: user.id,
          username: user.username,
          name: user.name,
          elo: user.elo,
          socketId: socket.id,
          connected: true,
        };
        room.status = 'active';
        opponent.socket.join(room.roomCode);
        socket.join(room.roomCode);
        io.to(room.roomCode).emit('match_found', serializeRoom(room));
        startClock(io, room);
      } else {
        queue.push({ socket, user });
        socket.emit('queue_joined', { timeControl: t.timeControl, tournamentId });
      }
    });

    socket.on('make_move', ({ roomCode, from, to, promotion = 'q', userId }) => {
      const room = rooms.get(roomCode);
      if (!room || room.status !== 'active') return;

      const turn = room.chess.turn();
      if (turn === 'w' && room.white?.userId !== userId) return;
      if (turn === 'b' && room.black?.userId !== userId) return;

      try {
        const move = room.chess.move({ from, to, promotion });
        if (!move) return;
        if (room.abortTimeout) {
          clearTimeout(room.abortTimeout);
          room.abortTimeout = null;
        }

        // Add increment to the player who just moved
        if (turn === 'w') {
          room.whiteTimeMs += room.incrementMs;
        } else {
          room.blackTimeMs += room.incrementMs;
        }
        room.lastMoveAt = Date.now();

        io.to(roomCode).emit('move_made', {
          move,
          ...serializeRoom(room),
        });

        if (room.chess.isCheckmate()) {
          endGame(io, room, turn === 'w' ? '1-0' : '0-1', 'checkmate');
        } else if (room.chess.isStalemate()) {
          endGame(io, room, '1/2-1/2', 'stalemate');
        } else if (room.chess.isDraw()) {
          endGame(io, room, '1/2-1/2', 'draw');
        }
      } catch {
        socket.emit('invalid_move', { message: 'Illegal move' });
      }
    });

    socket.on('resign', ({ roomCode, userId }) => {
      const room = rooms.get(roomCode);
      if (!room || room.status !== 'active') return;
      if (room.white?.userId === userId) {
        endGame(io, room, '0-1', 'resignation');
      } else if (room.black?.userId === userId) {
        endGame(io, room, '1-0', 'resignation');
      }
    });

    socket.on('offer_draw', ({ roomCode, userId }) => {
      const room = rooms.get(roomCode);
      if (!room || room.status !== 'active') return;
      socket.to(roomCode).emit('draw_offered', { fromUserId: userId });
    });

    socket.on('accept_draw', ({ roomCode }) => {
      const room = rooms.get(roomCode);
      if (!room || room.status !== 'active') return;
      endGame(io, room, '1/2-1/2', 'agreement');
    });

    socket.on('rematch', ({ roomCode, user }) => {
      const oldRoom = rooms.get(roomCode);
      if (!oldRoom) return;
      const newRoom = createRoom({ timeControl: oldRoom.timeControl });
      newRoom.white = {
        userId: user.id,
        username: user.username,
        name: user.name,
        elo: user.elo,
        socketId: socket.id,
        connected: true,
      };
      socket.join(newRoom.roomCode);
      socket.emit('room_joined', serializeRoom(newRoom));
      socket.to(roomCode).emit('rematch_created', { roomCode: newRoom.roomCode });
    });

    socket.on('quick_reaction', ({ roomCode, userId, username, text }) => {
      if (!roomCode || !text) return;
      io.to(roomCode).emit('reaction_received', { userId, username, text });
    });

    socket.on('fairplay:signal', ({ roomCode, userId, type }) => {
      const room = rooms.get(roomCode);
      if (!room || room.status !== 'active') return;
      if (!room.fairPlaySignals) room.fairPlaySignals = [];
      room.fairPlaySignals.push({ userId, type, at: new Date().toISOString() });
    });

    socket.on('disconnect', () => {
      for (const queue of quickMatchQueues.values()) {
        const idx = queue.findIndex((q) => q.socket.id === socket.id);
        if (idx !== -1) queue.splice(idx, 1);
      }
      for (const queue of tournamentQueues.values()) {
        const idx = queue.findIndex((q) => q.socket.id === socket.id);
        if (idx !== -1) queue.splice(idx, 1);
      }
      for (const room of rooms.values()) {
        if (room.white?.socketId === socket.id) {
          room.white.connected = false;
          io.to(room.roomCode).emit('game_state', serializeRoom(room));
          if (room.status === 'active' && !room.disconnectTimers.w) {
            room.disconnectTimers.w = setTimeout(() => {
              if (room.status === 'active' && !room.white?.connected) {
                endGame(io, room, '0-1', 'abandoned (disconnect)');
              }
            }, 25000);
          }
        }
        if (room.black?.socketId === socket.id) {
          room.black.connected = false;
          io.to(room.roomCode).emit('game_state', serializeRoom(room));
          if (room.status === 'active' && !room.disconnectTimers.b) {
            room.disconnectTimers.b = setTimeout(() => {
              if (room.status === 'active' && !room.black?.connected) {
                endGame(io, room, '1-0', 'abandoned (disconnect)');
              }
            }, 25000);
          }
        }
      }
    });
  });
}
