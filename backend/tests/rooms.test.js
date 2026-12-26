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

test('Multiple simultaneous rooms scale past 200 total cards, keep cards unique per room, and shuffle independently', () => {
  const rm = new RoomManager();
  const roomDecks = [];

  // Start 10 simultaneous 5-player rooms (500 dealt cards total across rooms)
  for (let r = 0; r < 10; r += 1) {
    const host = rm.createGuestSession(`Host_${r}`).session;
    const roomId = rm.createRoom(host.sessionToken).room.roomId;
    for (let p = 1; p < 5; p += 1) {
      const guest = rm.createGuestSession(`Guest_${r}_${p}`).session;
      rm.joinRoom(roomId, guest.sessionToken);
    }
    const started = rm.startMatch(roomId, host.sessionId);
    assert.equal(started.ok, true);

    const roomOwned = new Set();
    for (const player of started.room.match.players.values()) {
      assert.equal(player.deck.length, 10);
      for (const card of player.deck) {
        assert.ok(!roomOwned.has(card.id), `Duplicate card ${card.id} inside room ${roomId}`);
        roomOwned.add(card.id);
      }
    }
    assert.equal(roomOwned.size, 50);
    roomDecks.push(Array.from(roomOwned).join(','));
  }

  // Independent shuffles produce distinct card sets across rooms
  assert.ok(new Set(roomDecks).size > 1);
});
