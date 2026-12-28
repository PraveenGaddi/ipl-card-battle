import crypto from 'node:crypto';
import {
  CHALLENGE_WINDOW_MS,
  FINISHED_ROOM_TTL_MS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  RECONNECT_WINDOW_MS,
  TURN_DURATION_MS,
  WAITING_ROOM_TTL_MS,
} from '../game/constants.js';
import { createMatchState, forfeitDisconnectedPlayer, serializeMatchForPlayer } from '../game/engine.js';
import { createTeenPattiState, serializeTeenPattiForPlayer } from '../game/teenPattiEngine.js';
import { createBlindRankState, serializeBlindRankForPlayer } from '../game/blindRankEngine.js';
import { loadMasterCards } from '../game/deck.js';

const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_ACTIVE_ROOMS = 500;
const MAX_SESSIONS = 5000;
const SESSION_TTL_MS = 4 * 60 * 60_000;

export function sanitizeDisplayName(name) {
  if (typeof name !== 'string') return '';
  return name.trim().replace(/\s+/g, ' ').slice(0, 24);
}

export function isValidRoomId(roomId) {
  return typeof roomId === 'string' && /^[A-Z0-9]{6}$/.test(roomId);
}

export class RoomManager {
  constructor() {
    this.sessions = new Map(); // sessionToken -> { sessionId, displayName, createdAt, roomId }
    this.rooms = new Map(); // roomId -> room object
    this.disconnectTimers = new Map(); // `${roomId}:${sessionId}` -> timeoutId
    this.cleanupTimers = new Map(); // roomId -> timeoutId
    this.turnTimers = new Map(); // roomId -> timeoutId
    this.challengeTimers = new Map(); // roomId -> timeoutId
  }

  createGuestSession(displayName) {
    const cleanName = sanitizeDisplayName(displayName);
    if (cleanName.length < 2) {
      return { ok: false, error: 'Display name must be at least 2 characters' };
    }
    if (this.sessions.size >= MAX_SESSIONS) {
      this.pruneStaleSessions();
      if (this.sessions.size >= MAX_SESSIONS) {
        return { ok: false, error: 'Server is at capacity. Please try again shortly.' };
      }
    }
    const sessionToken = crypto.randomBytes(24).toString('hex');
    const sessionId = `guest_${crypto.randomUUID().slice(0, 8)}`;
    const session = {
      sessionToken,
      sessionId,
      displayName: cleanName,
      createdAt: Date.now(),
      roomId: null,
    };
    this.sessions.set(sessionToken, session);
    return { ok: true, session: { sessionToken, sessionId, displayName: cleanName } };
  }

  getSession(sessionToken) {
    if (typeof sessionToken !== 'string' || !sessionToken) return null;
    return this.sessions.get(sessionToken) || null;
  }

  updateSessionName(sessionToken, displayName) {
    const session = this.getSession(sessionToken);
    if (!session) return { ok: false, error: 'Invalid guest session' };
    const cleanName = sanitizeDisplayName(displayName);
    if (cleanName.length < 2) {
      return { ok: false, error: 'Display name must be at least 2 characters' };
    }
    session.displayName = cleanName;
    return { ok: true, session };
  }

  generateRoomId() {
    let code = '';
    do {
      code = Array.from({ length: 6 }, () => {
        const idx = crypto.randomInt(0, ROOM_CODE_CHARS.length);
        return ROOM_CODE_CHARS[idx];
      }).join('');
    } while (this.rooms.has(code));
    return code;
  }

  pruneStaleSessions() {
    const now = Date.now();
    for (const [token, s] of this.sessions.entries()) {
      const inActiveRoom = s.roomId && this.rooms.has(s.roomId);
      if (!inActiveRoom && now - s.createdAt > SESSION_TTL_MS) {
        this.sessions.delete(token);
      }
    }
  }

  getGloballyActiveCardIds() {
    const usedIds = new Set();
    for (const room of this.rooms.values()) {
      if (room.status !== 'playing' || !room.match) continue;
      for (const p of room.match.players.values()) {
        for (const c of p.deck) usedIds.add(c.id);
      }
      for (const item of room.match.centralPot) usedIds.add(item.card.id);
      for (const c of room.match.retiredCards) usedIds.add(c.id);
    }
    return usedIds;
  }

  createRoom(sessionToken, gameMode = 'classic') {
    const session = this.getSession(sessionToken);
    if (!session) {
      return { ok: false, error: 'Valid guest session required' };
    }
    if (this.rooms.size >= MAX_ACTIVE_ROOMS) {
      return { ok: false, error: 'Server room capacity reached. Please try again shortly.' };
    }

    const roomId = this.generateRoomId();
    const normalizedMode =
      gameMode === 'teen_patti' ? 'teen_patti' : gameMode === 'blind_rank' ? 'blind_rank' : 'classic';
    const room = {
      roomId,
      hostId: session.sessionId,
      gameMode: normalizedMode,
      status: 'waiting', // 'waiting' | 'playing' | 'finished'
      players: new Map(), // sessionId -> { id, sessionToken, name, connected, disconnectedAt, reconnectDeadline, socketId }
      messages: [], // { id, senderId, senderName, text, sentAt }
      match: null,
      teenPatti: null,
      blindRank: null,
      createdAt: Date.now(),
      lastActivityAt: Date.now(),
    };

    room.players.set(session.sessionId, {
      id: session.sessionId,
      sessionToken: session.sessionToken,
      name: session.displayName,
      connected: true,
      disconnectedAt: null,
      reconnectDeadline: null,
      socketId: null,
    });

    session.roomId = roomId;
    this.rooms.set(roomId, room);
    this.scheduleWaitingRoomExpiry(roomId);

    return { ok: true, room: this.serializeLobby(room) };
  }

  getRoom(roomId) {
    if (!isValidRoomId(roomId)) return null;
    return this.rooms.get(roomId) || null;
  }

  joinRoom(roomId, sessionToken) {
    const normalizedId = typeof roomId === 'string' ? roomId.trim().toUpperCase() : '';
    if (!isValidRoomId(normalizedId)) {
      return { ok: false, error: 'Invalid Room ID format (expected 6 characters)' };
    }

    const room = this.rooms.get(normalizedId);
    if (!room) {
      return { ok: false, error: 'Room not found or has expired' };
    }

    const session = this.getSession(sessionToken);
    if (!session) {
      return { ok: false, error: 'Valid guest session required' };
    }

    const existingPlayer = room.players.get(session.sessionId);
    if (existingPlayer) {
      const wasDisconnected = !existingPlayer.connected;
      // Allow re-attaching if they are already a member of this room (e.g. page refresh / reconnect)
      existingPlayer.name = session.displayName;
      existingPlayer.connected = true;
      existingPlayer.disconnectedAt = null;
      existingPlayer.reconnectDeadline = null;
      this.clearDisconnectTimer(normalizedId, session.sessionId);
      room.lastActivityAt = Date.now();
      return { ok: true, rejoined: wasDisconnected, room: this.serializeLobby(room) };
    }

    if (room.status !== 'waiting') {
      return { ok: false, error: 'Match has already started; new players cannot join' };
    }

    if (room.players.size >= MAX_PLAYERS) {
      return { ok: false, error: `Room is full (maximum ${MAX_PLAYERS} players)` };
    }

    room.players.set(session.sessionId, {
      id: session.sessionId,
      sessionToken: session.sessionToken,
      name: session.displayName,
      connected: true,
      disconnectedAt: null,
      reconnectDeadline: null,
      socketId: null,
    });

    session.roomId = normalizedId;
    room.lastActivityAt = Date.now();
    this.scheduleWaitingRoomExpiry(normalizedId);

    return { ok: true, rejoined: false, room: this.serializeLobby(room) };
  }

  leaveRoom(roomId, sessionId) {
    const room = this.rooms.get(roomId);
    if (!room) return { ok: false };

    const player = room.players.get(sessionId);
    if (!player) return { ok: false };

    this.clearDisconnectTimer(roomId, sessionId);

    if (room.status === 'waiting') {
      room.players.delete(sessionId);
      if (room.players.size === 0) {
        this.closeRoom(roomId);
        return { ok: true, roomClosed: true };
      }
      if (room.hostId === sessionId) {
        const nextHost = room.players.values().next().value;
        room.hostId = nextHost.id;
      }
      return { ok: true, roomClosed: false, lobby: this.serializeLobby(room) };
    }

    // During an active match, leaving forfeits the player deterministically
    if (room.status === 'playing' && room.match) {
      const forfeitResult = forfeitDisconnectedPlayer(room.match, sessionId);
      player.connected = false;
      if (forfeitResult.finished) {
        room.status = 'finished';
        this.scheduleFinishedRoomCleanup(roomId);
      }
      return { ok: true, forfeited: true, forfeitResult, roomClosed: false };
    }

    return { ok: true, roomClosed: false };
  }

  startMatch(roomId, sessionId) {
    const room = this.rooms.get(roomId);
    if (!room) return { ok: false, error: 'Room not found' };
    if (room.hostId !== sessionId) {
      return { ok: false, error: 'Only the room host can start the match' };
    }
    if (room.status !== 'waiting') {
      return { ok: false, error: 'Match has already started' };
    }
    if (room.players.size < MIN_PLAYERS) {
      return { ok: false, error: `At least ${MIN_PLAYERS} players are required to start` };
    }

    const playersList = Array.from(room.players.values());
    if (room.gameMode === 'teen_patti') {
      room.teenPatti = createTeenPattiState(playersList);
    } else if (room.gameMode === 'blind_rank') {
      room.blindRank = createBlindRankState(playersList);
    } else {
      room.match = createMatchState(playersList);
    }
    room.status = 'playing';
    room.lastActivityAt = Date.now();
    this.clearRoomCleanupTimer(roomId);

    return { ok: true, room };
  }

  markDisconnected(roomId, sessionId, onTimeoutCallback) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const player = room.players.get(sessionId);
    if (!player) return null;

    player.connected = false;
    player.disconnectedAt = Date.now();
    player.reconnectDeadline = Date.now() + RECONNECT_WINDOW_MS;

    const timerKey = `${roomId}:${sessionId}`;
    this.clearDisconnectTimer(roomId, sessionId);

    const timeoutId = setTimeout(() => {
      this.disconnectTimers.delete(timerKey);
      const currentRoom = this.rooms.get(roomId);
      if (!currentRoom) return;
      const currentPlayer = currentRoom.players.get(sessionId);
      if (!currentPlayer || currentPlayer.connected) return;

      if (currentRoom.status === 'waiting') {
        const res = this.leaveRoom(roomId, sessionId);
        onTimeoutCallback?.({ type: 'waiting_timeout', roomId, sessionId, ...res });
      } else if (currentRoom.status === 'playing' && currentRoom.match) {
        const forfeitResult = forfeitDisconnectedPlayer(currentRoom.match, sessionId);
        if (forfeitResult.finished) {
          currentRoom.status = 'finished';
          this.scheduleFinishedRoomCleanup(roomId);
        }
        onTimeoutCallback?.({
          type: 'match_timeout',
          roomId,
          sessionId,
          playerName: currentPlayer.name,
          forfeitResult,
        });
      }
    }, RECONNECT_WINDOW_MS);

    if (timeoutId.unref) timeoutId.unref();
    this.disconnectTimers.set(timerKey, timeoutId);

    return {
      playerId: sessionId,
      playerName: player.name,
      reconnectDeadline: player.reconnectDeadline,
    };
  }

  markReconnected(roomId, sessionId, socketId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const player = room.players.get(sessionId);
    if (!player) return null;

    this.clearDisconnectTimer(roomId, sessionId);
    player.connected = true;
    player.disconnectedAt = null;
    player.reconnectDeadline = null;
    player.socketId = socketId;
    room.lastActivityAt = Date.now();

    return { playerId: sessionId, playerName: player.name };
  }

  clearDisconnectTimer(roomId, sessionId) {
    const key = `${roomId}:${sessionId}`;
    const existing = this.disconnectTimers.get(key);
    if (existing) {
      clearTimeout(existing);
      this.disconnectTimers.delete(key);
    }
  }

  clearRoomCleanupTimer(roomId) {
    const existing = this.cleanupTimers.get(roomId);
    if (existing) {
      clearTimeout(existing);
      this.cleanupTimers.delete(roomId);
    }
  }

  scheduleWaitingRoomExpiry(roomId) {
    this.clearRoomCleanupTimer(roomId);
    const timeoutId = setTimeout(() => {
      const room = this.rooms.get(roomId);
      if (room && room.status === 'waiting') {
        this.closeRoom(roomId);
      }
    }, WAITING_ROOM_TTL_MS);
    if (timeoutId.unref) timeoutId.unref();
    this.cleanupTimers.set(roomId, timeoutId);
  }

  scheduleFinishedRoomCleanup(roomId) {
    this.clearRoomCleanupTimer(roomId);
    const timeoutId = setTimeout(() => {
      this.closeRoom(roomId);
    }, FINISHED_ROOM_TTL_MS);
    if (timeoutId.unref) timeoutId.unref();
    this.cleanupTimers.set(roomId, timeoutId);
  }

  clearTurnTimer(roomId) {
    const existing = this.turnTimers.get(roomId);
    if (existing) {
      clearTimeout(existing);
      this.turnTimers.delete(roomId);
    }
  }

  scheduleTurnTimer(roomId, expectedRoundId, onTurnTimeout) {
    this.clearTurnTimer(roomId);
    const room = this.rooms.get(roomId);
    if (!room || room.status !== 'playing' || !room.match || room.match.status === 'finished') {
      return;
    }
    const delay = Math.max(1000, (room.match.turnDeadline || Date.now() + TURN_DURATION_MS) - Date.now());
    const timeoutId = setTimeout(() => {
      this.turnTimers.delete(roomId);
      const currentRoom = this.rooms.get(roomId);
      if (!currentRoom || currentRoom.status !== 'playing' || !currentRoom.match) return;
      if (currentRoom.match.roundId !== expectedRoundId) return;
      onTurnTimeout?.(currentRoom);
    }, delay);
    if (timeoutId.unref) timeoutId.unref();
    this.turnTimers.set(roomId, timeoutId);
  }

  clearChallengeTimer(roomId) {
    const existing = this.challengeTimers.get(roomId);
    if (existing) {
      clearTimeout(existing);
      this.challengeTimers.delete(roomId);
    }
  }

  scheduleChallengeTimer(roomId, expectedRoundId, onChallengeTimeout) {
    this.clearChallengeTimer(roomId);
    const room = this.rooms.get(roomId);
    if (!room || room.status !== 'playing' || !room.match || room.match.status !== 'challenge_window') {
      return;
    }
    const delay = Math.max(500, (room.match.pendingChallenge?.deadline || Date.now() + CHALLENGE_WINDOW_MS) - Date.now());
    const timeoutId = setTimeout(() => {
      this.challengeTimers.delete(roomId);
      const currentRoom = this.rooms.get(roomId);
      if (!currentRoom || currentRoom.status !== 'playing' || !currentRoom.match) return;
      if (currentRoom.match.status !== 'challenge_window') return;
      if (currentRoom.match.roundId !== expectedRoundId) return;
      onChallengeTimeout?.(currentRoom);
    }, delay);
    if (timeoutId.unref) timeoutId.unref();
    this.challengeTimers.set(roomId, timeoutId);
  }

  closeRoom(roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return;
    for (const playerId of room.players.keys()) {
      this.clearDisconnectTimer(roomId, playerId);
    }
    this.clearRoomCleanupTimer(roomId);
    this.clearTurnTimer(roomId);
    this.clearChallengeTimer(roomId);
    this.rooms.delete(roomId);
  }

  serializeLobby(room) {
    return {
      roomId: room.roomId,
      hostId: room.hostId,
      gameMode: room.gameMode || 'classic',
      status: room.status,
      maxPlayers: MAX_PLAYERS,
      minPlayers: MIN_PLAYERS,
      players: Array.from(room.players.values()).map((p) => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        connected: p.connected,
        reconnectDeadline: p.reconnectDeadline,
      })),
    };
  }

  addChatMessage(roomId, sessionId, rawText) {
    const room = this.rooms.get(roomId);
    if (!room) return { ok: false, error: 'Room not found' };
    const player = room.players.get(sessionId);
    if (!player) return { ok: false, error: 'Not a member of this room' };

    const text = typeof rawText === 'string' ? rawText.trim().replace(/\s+/g, ' ').slice(0, 240) : '';
    if (!text) return { ok: false, error: 'Message cannot be empty' };

    const msg = {
      id: crypto.randomUUID(),
      senderId: player.id,
      senderName: player.name,
      text,
      sentAt: Date.now(),
    };
    room.messages.push(msg);
    if (room.messages.length > 100) {
      room.messages.shift();
    }
    room.lastActivityAt = Date.now();
    return { ok: true, message: msg };
  }

  serializeRoomForPlayer(room, viewerPlayerId) {
    return {
      lobby: this.serializeLobby(room),
      messages: room.messages || [],
      match: room.match ? serializeMatchForPlayer(room.match, viewerPlayerId) : null,
      teenPatti: room.teenPatti ? serializeTeenPattiForPlayer(room.teenPatti, viewerPlayerId) : null,
      blindRank: room.blindRank ? serializeBlindRankForPlayer(room.blindRank, viewerPlayerId) : null,
    };
  }
}
