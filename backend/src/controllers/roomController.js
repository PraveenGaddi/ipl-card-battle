import { loadMasterCards } from '../game/deck.js';
import { ATTRIBUTES, MAX_PLAYERS, MIN_PLAYERS, RECONNECT_WINDOW_MS } from '../game/constants.js';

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
  };
}
