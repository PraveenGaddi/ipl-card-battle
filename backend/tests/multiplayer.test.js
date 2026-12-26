import test from 'node:test';
import assert from 'node:assert/strict';
import { io as Client } from 'socket.io-client';
import { createAppServer } from '../src/server.js';

function connectClient(baseUrl, sessionToken) {
  return new Promise((resolve, reject) => {
    const socket = Client(baseUrl, {
      auth: { sessionToken },
      transports: ['websocket'],
    });
    socket.on('connect', () => resolve(socket));
    socket.on('connect_error', reject);
  });
}

function emitAck(socket, event, payload = {}) {
  return new Promise((resolve) => {
    socket.emit(event, payload, resolve);
  });
}

test('Socket.IO multiplayer flow: join, start, hidden opponent cards, turn enforcement, duplicate round guard', async (t) => {
  const { server, roomManager } = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => {
    server.close();
  });

  const s1 = roomManager.createGuestSession('ViratFan').session;
  const s2 = roomManager.createGuestSession('DhoniFan').session;
  const s3 = roomManager.createGuestSession('RohitFan').session;

  const created = roomManager.createRoom(s1.sessionToken);
  const roomId = created.room.roomId;

  const c1 = await connectClient(baseUrl, s1.sessionToken);
  const c2 = await connectClient(baseUrl, s2.sessionToken);
  const c3 = await connectClient(baseUrl, s3.sessionToken);

  t.after(() => {
    c1.disconnect();
    c2.disconnect();
    c3.disconnect();
  });

  const j1 = await emitAck(c1, 'join_room', { roomId });
  const j2 = await emitAck(c2, 'join_room', { roomId });
  const j3 = await emitAck(c3, 'join_room', { roomId });
  assert.equal(j1.ok, true);
  assert.equal(j2.ok, true);
  assert.equal(j3.ok, true);

  // Non-host cannot start
  const badStart = await emitAck(c2, 'start_game');
  assert.equal(badStart.ok, false);

  // Host starts
  const started = await emitAck(c1, 'start_game');
  assert.equal(started.ok, true);

  const st1 = await emitAck(c1, 'request_state');
  const st2 = await emitAck(c2, 'request_state');
  assert.equal(st1.state.match.myCardCount, 10);
  assert.equal(st2.state.match.myCardCount, 10);
  assert.ok(st1.state.match.myTopCard);
  assert.notEqual(st1.state.match.myTopCard.id, st2.state.match.myTopCard.id);

  // Determine whose turn it is
  const turnId = st1.state.match.currentTurnPlayerId;
  const roundId = st1.state.match.roundId;
  const clientsById = new Map([
    [s1.sessionId, c1],
    [s2.sessionId, c2],
    [s3.sessionId, c3],
  ]);

  const activeClient = clientsById.get(turnId);
  const wrongClient = clientsById.get(turnId === s1.sessionId ? s2.sessionId : s1.sessionId);

  // Out-of-turn player rejected
  const badTurn = await emitAck(wrongClient, 'select_attribute', { attribute: 'runs', roundId });
  assert.equal(badTurn.ok, false);

  // Invalid attribute rejected
  const badAttr = await emitAck(activeClient, 'select_attribute', { attribute: 'strikeRate', roundId });
  assert.equal(badAttr.ok, false);

  // Valid attribute succeeds
  const validPlay = await emitAck(activeClient, 'select_attribute', { attribute: 'matches', roundId });
  assert.equal(validPlay.ok, true);

  // Duplicate submission with same roundId rejected
  const dupPlay = await emitAck(activeClient, 'select_attribute', { attribute: 'matches', roundId });
  assert.equal(dupPlay.ok, false);

  // Room chat broadcast
  const chatPromise = new Promise((resolve) => c2.once('chat_message', resolve));
  const chatAck = await emitAck(c1, 'send_chat', { text: 'Good luck everyone!' });
  assert.equal(chatAck.ok, true);
  const receivedMsg = await chatPromise;
  assert.equal(receivedMsg.text, 'Good luck everyone!');
  assert.equal(receivedMsg.senderName, 'ViratFan');
});
