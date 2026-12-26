import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomManager } from '../src/rooms/roomManager.js';

test('RoomManager creates rooms, enforces 2..5 player limits, and validates host start', () => {
  const rm = new RoomManager();
  const s1 = rm.createGuestSession('HostUser');
  assert.equal(s1.ok, true);

  const created = rm.createRoom(s1.session.sessionToken);
  assert.equal(created.ok, true);
  const roomId = created.room.roomId;

  // Cannot start with 1 player
  const earlyStart = rm.startMatch(roomId, s1.session.sessionId);
  assert.equal(earlyStart.ok, false);

  // Join 4 more players (total 5)
  const sessions = [s1.session];
  for (let i = 2; i <= 5; i += 1) {
    const s = rm.createGuestSession(`Player${i}`);
    sessions.push(s.session);
    const joined = rm.joinRoom(roomId, s.session.sessionToken);
    assert.equal(joined.ok, true);
  }

  // 6th player rejected
  const s6 = rm.createGuestSession('Player6');
  const fullJoin = rm.joinRoom(roomId, s6.session.sessionToken);
  assert.equal(fullJoin.ok, false);
  assert.match(fullJoin.error, /full/i);

  // Invalid room ID rejected
  const invalidJoin = rm.joinRoom('ZZZZZZ', s6.session.sessionToken);
  assert.equal(invalidJoin.ok, false);

  // Non-host cannot start
  const nonHostStart = rm.startMatch(roomId, sessions[1].sessionId);
  assert.equal(nonHostStart.ok, false);

  // Host starts
  const hostStart = rm.startMatch(roomId, sessions[0].sessionId);
  assert.equal(hostStart.ok, true);

  // Cannot join active match
  const s7 = rm.createGuestSession('LateJoiner');
  const lateJoin = rm.joinRoom(roomId, s7.session.sessionToken);
  assert.equal(lateJoin.ok, false);
  assert.match(lateJoin.error, /started/i);
});

test('Simultaneously running rooms never share any cards and reject start when 200-card pool is exhausted', () => {
  const rm = new RoomManager();
  const seenGlobalCards = new Set();

  // Start 4 rooms of 5 players each = 4 * 50 = 200 cards
  for (let r = 0; r < 4; r += 1) {
    const host = rm.createGuestSession(`Host_${r}`).session;
    const roomId = rm.createRoom(host.sessionToken).room.roomId;
    for (let p = 1; p < 5; p += 1) {
      const guest = rm.createGuestSession(`Guest_${r}_${p}`).session;
      rm.joinRoom(roomId, guest.sessionToken);
    }
    const started = rm.startMatch(roomId, host.sessionId);
    assert.equal(started.ok, true);

    for (const player of started.room.match.players.values()) {
      for (const card of player.deck) {
        assert.ok(!seenGlobalCards.has(card.id), `Duplicate card ${card.id} across active rooms!`);
        seenGlobalCards.add(card.id);
      }
    }
  }
  assert.equal(seenGlobalCards.size, 200);

  // 5th room cannot start while all 200 cards are in active matches
  const h5 = rm.createGuestSession('Host_5').session;
  const r5 = rm.createRoom(h5.sessionToken).room.roomId;
  const g5 = rm.createGuestSession('Guest_5').session;
  rm.joinRoom(r5, g5.sessionToken);
  const fifthStart = rm.startMatch(r5, h5.sessionId);
  assert.equal(fifthStart.ok, false);
  assert.match(fifthStart.error, /200 IPL cards/i);
});
