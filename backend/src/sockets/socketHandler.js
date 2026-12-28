import {
  openChallengeWindow,
  playRound,
  resolveChallengeWindowTimeout,
  resolveTurnTimeout,
  submitCardSwap,
  submitCounterChallenge,
} from '../game/engine.js';
import { applyTeenPattiAction } from '../game/teenPattiEngine.js';
import { submitBlindRankSlot } from '../game/blindRankEngine.js';
import { saveFinishedMatch } from '../services/supabaseClient.js';

export function registerSocketHandlers(io, roomManager) {
  // Authenticate every socket connection with a backend-issued guest session token
  io.use((socket, next) => {
    const token = socket.handshake.auth?.sessionToken;
    const session = roomManager.getSession(token);
    if (!session) {
      return next(new Error('UNAUTHORIZED_SESSION'));
    }
    socket.data.session = session;
    return next();
  });

  function emitPersonalizedRoomState(room, eventName = null, extraPayload = {}) {
    for (const player of room.players.values()) {
      if (player.socketId) {
        const snapshot = roomManager.serializeRoomForPlayer(room, player.id);
        io.to(player.socketId).emit('room_state', snapshot);
        if (eventName) {
          io.to(player.socketId).emit(eventName, { ...extraPayload, state: snapshot });
        }
      }
    }
  }

  function scheduleRoomTurnTimer(room) {
    if (!room || room.status !== 'playing' || !room.match || room.match.status === 'finished') {
      roomManager.clearTurnTimer(room?.roomId);
      return;
    }
    const roomId = room.roomId;
    roomManager.scheduleTurnTimer(roomId, room.match.roundId, (currentRoom) => {
      const outcome = resolveTurnTimeout(currentRoom.match, currentRoom.match.roundId);
      if (!outcome.ok) return;
      const { result, finished } = outcome;

      io.to(roomId).emit('cards_revealed', {
        roundNumber: result.roundNumber,
        attribute: result.attribute,
        isTimeoutWin: true,
        revealed: result.revealed,
      });
      io.to(roomId).emit('round_completed', {
        roundNumber: result.roundNumber,
        winnerId: result.winnerId,
        winnerName: result.winnerName,
        cardsWonCount: result.cardsWonCount,
        isTimeoutWin: true,
      });
      if (result.eliminated?.length) {
        for (const elim of result.eliminated) {
          io.to(roomId).emit('player_eliminated', elim);
        }
      }
      if (finished) {
        currentRoom.status = 'finished';
        roomManager.clearTurnTimer(roomId);
        roomManager.scheduleFinishedRoomCleanup(roomId);
        io.to(roomId).emit('game_finished', {
          winnerId: currentRoom.match.winnerId,
          totalRoundsPlayed: currentRoom.match.roundHistory.length,
        });
        const matchPlayers = Array.from(currentRoom.match.players.values());
        const winner = currentRoom.match.players.get(currentRoom.match.winnerId);
        saveFinishedMatch({
          roomId,
          gameMode: 'classic',
          winnerName: winner?.name || 'Champion',
          playerCount: matchPlayers.length,
          totalRounds: currentRoom.match.roundHistory.length,
          players: matchPlayers.map((p) => ({
            name: p.name,
            isWinner: p.id === currentRoom.match.winnerId,
            points: p.id === currentRoom.match.winnerId ? 100 : p.roundsWon * 10,
          })),
        }).catch(() => {});
      } else {
        io.to(roomId).emit('turn_started', {
          currentTurnPlayerId: currentRoom.match.currentTurnPlayerId,
          roundNumber: currentRoom.match.roundNumber,
          roundId: currentRoom.match.roundId,
          turnDeadline: currentRoom.match.turnDeadline,
        });
        scheduleRoomTurnTimer(currentRoom);
      }
      emitPersonalizedRoomState(currentRoom);
    });
  }

  function broadcastRoundOutcome(room, outcome) {
    const roomId = room.roomId;
    const { result, finished } = outcome;

    io.to(roomId).emit('cards_revealed', {
      roundNumber: result.roundNumber,
      attribute: result.attribute,
      counteredBy: result.counteredBy || null,
      revealed: result.revealed,
    });

    if (result.outcome === 'tie') {
      io.to(roomId).emit('tie_started', {
        roundNumber: result.roundNumber,
        attribute: result.attribute,
        tiedPlayerIds: result.tiedPlayerIds,
        tiedPlayerNames: result.tiedPlayerNames,
        potSize: result.potSize,
      });
    } else {
      io.to(roomId).emit('round_completed', {
        roundNumber: result.roundNumber,
        winnerId: result.winnerId,
        winnerName: result.winnerName,
        cardsWonCount: result.cardsWonCount,
      });
    }

    if (result.eliminated?.length) {
      for (const elim of result.eliminated) {
        io.to(roomId).emit('player_eliminated', elim);
      }
    }

    if (finished) {
      room.status = 'finished';
      roomManager.clearTurnTimer(roomId);
      roomManager.clearChallengeTimer(roomId);
      roomManager.scheduleFinishedRoomCleanup(roomId);
      io.to(roomId).emit('game_finished', {
        winnerId: room.match.winnerId,
        totalRoundsPlayed: room.match.roundHistory.length,
      });
      const matchPlayers = Array.from(room.match.players.values());
      const winner = room.match.players.get(room.match.winnerId);
      saveFinishedMatch({
        roomId,
        gameMode: 'classic',
        winnerName: winner?.name || 'Champion',
        playerCount: matchPlayers.length,
        totalRounds: room.match.roundHistory.length,
        players: matchPlayers.map((p) => ({
          name: p.name,
          isWinner: p.id === room.match.winnerId,
          points: p.id === room.match.winnerId ? 100 : p.roundsWon * 10,
        })),
      }).catch(() => {});
    } else {
      io.to(roomId).emit('turn_started', {
        currentTurnPlayerId: room.match.currentTurnPlayerId,
        roundNumber: room.match.roundNumber,
        roundId: room.match.roundId,
        turnDeadline: room.match.turnDeadline,
      });
      scheduleRoomTurnTimer(room);
    }

    emitPersonalizedRoomState(room);
  }

  io.on('connection', (socket) => {
    const session = socket.data.session;
    const eventTimestamps = [];

    function resolveActiveRoom() {
      const roomId = socket.data.roomId || session.roomId;
      if (!roomId) return null;
      const room = roomManager.getRoom(roomId);
      if (!room || !room.players.has(session.sessionId)) return null;
      if (socket.data.roomId !== roomId) {
        socket.data.roomId = roomId;
        socket.join(roomId);
      }
      const p = room.players.get(session.sessionId);
      if (p) {
        p.socketId = socket.id;
        p.connected = true;
      }
      return room;
    }

    function checkSocketRateLimit() {
      const now = Date.now();
      while (eventTimestamps.length > 0 && now - eventTimestamps[0] > 10_000) {
        eventTimestamps.shift();
      }
      if (eventTimestamps.length >= 40) {
        return false;
      }
      eventTimestamps.push(now);
      return true;
    }

    socket.on('join_room', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Too many requests, please slow down.' });
        return;
      }
      const roomId = payload && typeof payload.roomId === 'string' ? payload.roomId : '';
      const res = roomManager.joinRoom(roomId, session.sessionToken);
      if (!res.ok) {
        ack?.({ ok: false, error: res.error });
        return;
      }

      const normalizedRoomId = res.room.roomId;
      const room = roomManager.getRoom(normalizedRoomId);
      const player = room.players.get(session.sessionId);
      player.socketId = socket.id;

      socket.join(normalizedRoomId);
      socket.data.roomId = normalizedRoomId;

      if (res.rejoined) {
        io.to(normalizedRoomId).emit('player_reconnected', {
          playerId: session.sessionId,
          playerName: session.displayName,
        });
      } else {
        io.to(normalizedRoomId).emit('player_joined', {
          playerId: session.sessionId,
          playerName: session.displayName,
          lobby: res.room,
        });
      }

      emitPersonalizedRoomState(room);
      ack?.({ ok: true, state: roomManager.serializeRoomForPlayer(room, session.sessionId) });
    });

    socket.on('request_state', (_payload, ack) => {
      const roomId = socket.data.roomId || session.roomId;
      const room = roomManager.getRoom(roomId);
      if (!room || !room.players.has(session.sessionId)) {
        ack?.({ ok: false, error: 'Not in an active room' });
        return;
      }
      const player = room.players.get(session.sessionId);
      player.socketId = socket.id;
      socket.join(roomId);
      const state = roomManager.serializeRoomForPlayer(room, session.sessionId);
      ack?.({ ok: true, state });
    });

    socket.on('start_game', (_payload, ack) => {
      const activeRoom = resolveActiveRoom();
      const roomId = activeRoom?.roomId || socket.data.roomId;
      const res = roomManager.startMatch(roomId, session.sessionId);
      if (!res.ok) {
        ack?.({ ok: false, error: res.error });
        return;
      }

      const room = res.room;
      if (room.gameMode === 'teen_patti' || room.gameMode === 'blind_rank') {
        emitPersonalizedRoomState(room, 'game_started', { gameMode: room.gameMode });
        ack?.({ ok: true });
        return;
      }

      emitPersonalizedRoomState(room, 'game_started', {
        currentTurnPlayerId: room.match.currentTurnPlayerId,
        roundNumber: room.match.roundNumber,
        turnDeadline: room.match.turnDeadline,
      });
      io.to(roomId).emit('turn_started', {
        currentTurnPlayerId: room.match.currentTurnPlayerId,
        roundNumber: room.match.roundNumber,
        roundId: room.match.roundId,
        turnDeadline: room.match.turnDeadline,
      });
      scheduleRoomTurnTimer(room);

      ack?.({ ok: true });
    });

    socket.on('select_attribute', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Too many requests, please slow down.' });
        return;
      }
      const attribute = payload && typeof payload.attribute === 'string' ? payload.attribute : '';
      const roundId = payload && typeof payload.roundId === 'string' ? payload.roundId : '';
      const room = resolveActiveRoom();
      const roomId = room?.roomId;
      if (!room || room.status !== 'playing' || !room.match) {
        ack?.({ ok: false, error: 'No active match in this room' });
        return;
      }

      const outcome = openChallengeWindow(room.match, session.sessionId, attribute, roundId);
      if (!outcome.ok) {
        ack?.({ ok: false, error: outcome.error });
        return;
      }

      roomManager.clearTurnTimer(roomId);

      io.to(roomId).emit('category_selected', {
        playerId: session.sessionId,
        attribute,
        roundNumber: room.match.roundNumber,
      });

      if (outcome.immediate) {
        broadcastRoundOutcome(room, outcome);
        ack?.({ ok: true, result: outcome.result });
        return;
      }

      // Challenge/Swap window is open for 5 seconds
      const scheduleChallengeResolution = (targetRoom) => {
        roomManager.scheduleChallengeTimer(targetRoom.roomId, targetRoom.match.roundId, (currentRoom) => {
          const res = resolveChallengeWindowTimeout(currentRoom.match, currentRoom.match.roundId);
          if (res.ok) {
            broadcastRoundOutcome(currentRoom, res);
          }
        });
      };

      io.to(roomId).emit('challenge_window_started', outcome.pendingChallenge);
      emitPersonalizedRoomState(room);
      scheduleChallengeResolution(room);

      ack?.({ ok: true, challengeWindow: true });
    });

    socket.on('counter_challenge', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Too many requests, please slow down.' });
        return;
      }
      const attribute = payload && typeof payload.attribute === 'string' ? payload.attribute : '';
      const roundId = payload && typeof payload.roundId === 'string' ? payload.roundId : '';
      const room = resolveActiveRoom();
      const roomId = room?.roomId;
      if (!room || room.status !== 'playing' || !room.match) {
        ack?.({ ok: false, error: 'No active match in this room' });
        return;
      }

      const outcome = submitCounterChallenge(room.match, session.sessionId, attribute, roundId);
      if (!outcome.ok) {
        ack?.({ ok: false, error: outcome.error });
        return;
      }

      io.to(roomId).emit('counter_triggered', outcome.counteredBy);
      emitPersonalizedRoomState(room);
      roomManager.scheduleChallengeTimer(roomId, room.match.roundId, (currentRoom) => {
        const res = resolveChallengeWindowTimeout(currentRoom.match, currentRoom.match.roundId);
        if (res.ok) {
          broadcastRoundOutcome(currentRoom, res);
        }
      });
      ack?.({ ok: true, counteredBy: outcome.counteredBy, pendingChallenge: outcome.pendingChallenge });
    });

    socket.on('swap_card', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Too many requests, please slow down.' });
        return;
      }
      const roundId = payload && typeof payload.roundId === 'string' ? payload.roundId : '';
      const room = resolveActiveRoom();
      const roomId = room?.roomId;
      if (!room || room.status !== 'playing' || !room.match) {
        ack?.({ ok: false, error: 'No active match in this room' });
        return;
      }

      const outcome = submitCardSwap(room.match, session.sessionId, roundId);
      if (!outcome.ok) {
        ack?.({ ok: false, error: outcome.error });
        return;
      }

      io.to(roomId).emit('card_swapped', outcome.swappedBy);
      emitPersonalizedRoomState(room);
      roomManager.scheduleChallengeTimer(roomId, room.match.roundId, (currentRoom) => {
        const res = resolveChallengeWindowTimeout(currentRoom.match, currentRoom.match.roundId);
        if (res.ok) {
          broadcastRoundOutcome(currentRoom, res);
        }
      });
      ack?.({ ok: true, swappedBy: outcome.swappedBy, pendingChallenge: outcome.pendingChallenge });
    });

    socket.on('teen_patti_action', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Too many requests, please slow down.' });
        return;
      }
      const action = payload && typeof payload.action === 'string' ? payload.action : '';
      const room = resolveActiveRoom();
      const roomId = room?.roomId;
      if (!room || room.gameMode !== 'teen_patti' || !room.teenPatti) {
        ack?.({ ok: false, error: 'No active Cricket Teen Patti match in this room' });
        return;
      }

      const res = applyTeenPattiAction(room.teenPatti, session.sessionId, action, payload || {});
      if (!res.ok) {
        ack?.({ ok: false, error: res.error });
        return;
      }
      if (room.teenPatti.status === 'match_finished') {
        room.status = 'finished';
        roomManager.scheduleFinishedRoomCleanup(roomId);
        const tpPlayers = Array.from(room.teenPatti.players.values());
        const winner = room.teenPatti.players.get(room.teenPatti.winnerId);
        saveFinishedMatch({
          roomId,
          gameMode: 'teen_patti',
          winnerName: winner?.name || 'Champion',
          playerCount: tpPlayers.length,
          totalRounds: room.teenPatti.roundNumber,
          players: tpPlayers.map((p) => ({
            name: p.name,
            isWinner: p.id === room.teenPatti.winnerId,
            points: Math.max(0, p.points),
          })),
        }).catch(() => {});
      }
      emitPersonalizedRoomState(room);
      ack?.({ ok: true });
    });

    socket.on('blind_rank_place', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Too many requests, please slow down.' });
        return;
      }
      const room = resolveActiveRoom();
      const roomId = room?.roomId;
      if (!room || room.gameMode !== 'blind_rank' || !room.blindRank) {
        ack?.({ ok: false, error: 'No active Blind 1-10 Ranking match in this room' });
        return;
      }
      const res = submitBlindRankSlot(room.blindRank, session.sessionId, payload?.slotIndex);
      if (!res.ok) {
        ack?.({ ok: false, error: res.error });
        return;
      }
      if (res.finished) {
        room.status = 'finished';
        roomManager.scheduleFinishedRoomCleanup(roomId);
        const brPlayers = Array.from(room.blindRank.players.values());
        const winner = room.blindRank.players.get(room.blindRank.winnerId);
        saveFinishedMatch({
          roomId,
          gameMode: 'blind_rank',
          winnerName: winner?.name || 'Champion',
          playerCount: brPlayers.length,
          totalRounds: 10,
          players: brPlayers.map((p) => ({
            name: p.name,
            isWinner: p.id === room.blindRank.winnerId,
            points: p.score || 0,
          })),
        }).catch(() => {});
      }
      emitPersonalizedRoomState(room);
      ack?.({ ok: true });
    });

    socket.on('send_chat', (payload, ack) => {
      if (!checkSocketRateLimit()) {
        ack?.({ ok: false, error: 'Chat rate limit exceeded, slow down.' });
        return;
      }
      const text = payload && typeof payload.text === 'string' ? payload.text : '';
      const room = resolveActiveRoom();
      const roomId = room?.roomId;
      if (!roomId) {
        ack?.({ ok: false, error: 'Not in a room' });
        return;
      }
      const res = roomManager.addChatMessage(roomId, session.sessionId, text);
      if (!res.ok) {
        ack?.({ ok: false, error: res.error });
        return;
      }
      io.to(roomId).emit('chat_message', res.message);
      ack?.({ ok: true, message: res.message });
    });

    socket.on('leave_room', (_payload, ack) => {
      const roomId = socket.data.roomId;
      if (!roomId) {
        ack?.({ ok: true });
        return;
      }

      socket.leave(roomId);
      socket.data.roomId = null;

      const res = roomManager.leaveRoom(roomId, session.sessionId);
      if (!res.ok) {
        ack?.({ ok: true });
        return;
      }

      if (res.roomClosed) {
        io.to(roomId).emit('room_closed', { roomId });
      } else {
        io.to(roomId).emit('player_left', {
          playerId: session.sessionId,
          playerName: session.displayName,
        });
        const room = roomManager.getRoom(roomId);
        if (room) {
          if (res.forfeitResult?.finished) {
            io.to(roomId).emit('game_finished', {
              winnerId: res.forfeitResult.winnerId,
              totalRoundsPlayed: room.match.roundHistory.length,
            });
          }
          emitPersonalizedRoomState(room);
        }
      }
      ack?.({ ok: true });
    });

    socket.on('disconnect', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;
      const room = roomManager.getRoom(roomId);
      if (!room) return;
      const player = room.players.get(session.sessionId);
      if (!player || player.socketId !== socket.id) return;

      const info = roomManager.markDisconnected(roomId, session.sessionId, (timeoutEvent) => {
        if (timeoutEvent.type === 'waiting_timeout') {
          if (timeoutEvent.roomClosed) {
            io.to(roomId).emit('room_closed', { roomId });
          } else {
            io.to(roomId).emit('player_left', {
              playerId: session.sessionId,
              playerName: session.displayName,
              reason: 'disconnect_timeout',
            });
            const updatedRoom = roomManager.getRoom(roomId);
            if (updatedRoom) emitPersonalizedRoomState(updatedRoom);
          }
        } else if (timeoutEvent.type === 'match_timeout') {
          io.to(roomId).emit('player_eliminated', {
            playerId: session.sessionId,
            playerName: timeoutEvent.playerName,
            reason: 'disconnect_timeout',
          });
          const updatedRoom = roomManager.getRoom(roomId);
          if (updatedRoom) {
            if (timeoutEvent.forfeitResult.finished) {
              io.to(roomId).emit('game_finished', {
                winnerId: timeoutEvent.forfeitResult.winnerId,
                totalRoundsPlayed: updatedRoom.match.roundHistory.length,
              });
            } else {
              io.to(roomId).emit('turn_started', {
                currentTurnPlayerId: updatedRoom.match.currentTurnPlayerId,
                roundNumber: updatedRoom.match.roundNumber,
                roundId: updatedRoom.match.roundId,
              });
            }
            emitPersonalizedRoomState(updatedRoom);
          }
        }
      });

      if (info) {
        io.to(roomId).emit('player_disconnected', info);
        emitPersonalizedRoomState(room);
      }
    });
  });
}
