import { loadMasterCards } from '../game/deck.js';
import { ATTRIBUTES, MAX_PLAYERS, MIN_PLAYERS, RECONNECT_WINDOW_MS } from '../game/constants.js';
import { getLeaderboardData, saveArcadeScore, saveFeedback } from '../services/supabaseClient.js';

export function createRoomController(roomManager) {
  return {
    health(_req, res) {
      res.json({
        status: 'ok',
        uptimeSeconds: Math.floor(process.uptime()),
        activeRooms: roomManager.rooms.size,
        timestamp: new Date().toISOString(),
      });
    },

    getMeta(_req, res) {
      const cards = loadMasterCards();
      res.json({
        minPlayers: MIN_PLAYERS,
        maxPlayers: MAX_PLAYERS,
        reconnectWindowSeconds: RECONNECT_WINDOW_MS / 1000,
        totalCards: cards.length,
        attributes: ATTRIBUTES,
      });
    },

    getAllCards(_req, res) {
      const cards = loadMasterCards();
      res.json({ cards });
    },

    getFeaturedCards(_req, res) {
      const cards = loadMasterCards();
      const priorityNames = [
        'Sachin Tendulkar',
        'Rohit Sharma',
        'Virat Kohli',
        'Brian Lara',
        'Jasprit Bumrah',
        'MS Dhoni',
      ];
      const byName = new Map(cards.map((c) => [c.name, c]));
      const featured = priorityNames.map((n) => byName.get(n)).filter(Boolean);
      res.json({ cards: featured });
    },

    createSession(req, res) {
      const { displayName, sessionToken } = req.body || {};
      if (sessionToken) {
        const existing = roomManager.getSession(sessionToken);
        if (existing) {
          if (displayName) {
            const updated = roomManager.updateSessionName(sessionToken, displayName);
            if (!updated.ok) return res.status(400).json({ error: updated.error });
          }
          return res.json({
            sessionToken: existing.sessionToken,
            sessionId: existing.sessionId,
            displayName: existing.displayName,
          });
        }
      }

      const result = roomManager.createGuestSession(displayName);
      if (!result.ok) {
        return res.status(400).json({ error: result.error });
      }
      return res.status(201).json(result.session);
    },

    createRoom(req, res) {
      const { sessionToken, gameMode } = req.body || {};
      const result = roomManager.createRoom(sessionToken, gameMode);
      if (!result.ok) {
        return res.status(400).json({ error: result.error });
      }
      return res.status(201).json({ room: result.room });
    },

    getRoomStatus(req, res) {
      const token = req.headers['x-session-token'];
      const session = roomManager.getSession(token);
      if (!session) {
        return res.status(401).json({ error: 'Valid guest session required' });
      }
      const roomId = (req.params.roomId || '').trim().toUpperCase();
      const room = roomManager.getRoom(roomId);
      if (!room) {
        return res.status(404).json({ error: 'Room not found or expired' });
      }
      // Strict privacy: do not expose player names to non-members before joining
      const isMember = room.players.has(session.sessionId);
      if (isMember) {
        return res.json({ room: roomManager.serializeLobby(room) });
      }
      return res.json({
        room: {
          roomId: room.roomId,
          status: room.status,
          playerCount: room.players.size,
          maxPlayers: MAX_PLAYERS,
          joinable: room.status === 'waiting' && room.players.size < MAX_PLAYERS,
        },
      });
    },

    async getLeaderboard(_req, res) {
      const data = await getLeaderboardData();
      return res.json(data);
    },

    async postArcadeScore(req, res) {
      const token = req.headers['x-session-token'];
      const session = roomManager.getSession(token);
      if (!session) {
        return res.status(401).json({ error: 'Valid guest session required' });
      }
      const { gameKey, score } = req.body || {};
      const maxByGame = { higher_lower: 84, blind_rank_solo: 100, solo_battle: 1000 };
      if (!Object.hasOwn(maxByGame, gameKey) || typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > maxByGame[gameKey]) {
        return res.status(400).json({ error: 'Invalid arcade score payload' });
      }
      const result = await saveArcadeScore({ playerName: session.displayName, gameKey, score });
      if (!result.ok && !result.skipped) {
        return res.status(500).json({ error: result.error || 'Could not save score' });
      }
      return res.status(201).json(result);
    },

    async postFeedback(req, res) {
      const { playerName, message } = req.body || {};
      const cleanName =
        typeof playerName === 'string' && playerName.trim()
          ? playerName.trim().replace(/[<>]/g, '').slice(0, 24)
          : 'Guest';
      const cleanMsg =
        typeof message === 'string' ? message.trim().replace(/[<>]/g, '').slice(0, 500) : '';
      if (cleanMsg.length < 3) {
        return res.status(400).json({ error: 'Feedback message must be at least 3 characters' });
      }
      const result = await saveFeedback({ playerName: cleanName, message: cleanMsg });
      if (!result.ok && !result.skipped) {
        return res.status(500).json({ error: result.error || 'Could not save feedback' });
      }
      return res.status(201).json(result);
    },
  };
}
