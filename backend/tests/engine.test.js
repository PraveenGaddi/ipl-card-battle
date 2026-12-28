import test from 'node:test';
import assert from 'node:assert/strict';
import { dealDecks, loadMasterCards } from '../src/game/deck.js';
import {
  compareAttributeValues,
  createMatchState,
  forfeitDisconnectedPlayer,
  openChallengeWindow,
  playRound,
  resolveChallengeWindowTimeout,
  resolveTurnTimeout,
  submitCardSwap,
  submitCounterChallenge,
} from '../src/game/engine.js';

function makeMockCard(id, runs, matches = 100) {
  return {
    id,
    cardNumber: Number(id.replace(/\D/g, '')) || 1,
    name: `Player ${id}`,
    country: 'India',
    role: 'Batsman',
    team: 'RCB',
    image: null,
    rarity: 'Common',
    statsCutoff: 'IPL 2026',
    stats: {
      runs,
      sixes: 10,
      fours: 20,
      centuries: 0,
      halfCenturies: 1,
      highestScore: 60,
      wickets: 0,
      maidens: 0,
      catches: 5,
      runOuts: 1,
      matches,
    },
  };
}

test('dealDecks deals 10 unique cards per player for 2..5 players', () => {
  const master = loadMasterCards();
  for (const count of [2, 3, 4, 5]) {
    const playerIds = Array.from({ length: count }, (_, i) => `p${i + 1}`);
    const { decks, unusedCount } = dealDecks(playerIds, master, 10);
    assert.equal(unusedCount, 200 - count * 10);

    const allOwned = new Set();
    for (const id of playerIds) {
      const hand = decks.get(id);
      assert.equal(hand.length, 10);
      for (const c of hand) {
        assert.ok(!allOwned.has(c.id));
        allOwned.add(c.id);
      }
    }
  }
});

test('compareAttributeValues ranks numbers higher and treats null as lower than verified numbers', () => {
  assert.equal(compareAttributeValues(500, 400), 1);
  assert.equal(compareAttributeValues(400, 500), -1);
  assert.equal(compareAttributeValues(400, 400), 0);
  assert.equal(compareAttributeValues(0, null), 1);
  assert.equal(compareAttributeValues(null, 0), -1);
  assert.equal(compareAttributeValues(null, null), 0);

  // Lower economy wins
  assert.equal(compareAttributeValues(4.2, 5.1, 'economy'), 1);
  assert.equal(compareAttributeValues(5.5, 4.8, 'economy'), -1);
  assert.equal(compareAttributeValues(4.5, null, 'economy'), 1);
  assert.equal(compareAttributeValues(null, 4.5, 'economy'), -1);

  // Best bowling: higher wickets wins, then fewer runs conceded
  assert.equal(compareAttributeValues('6/19', '5/10', 'bestBowling'), 1);
  assert.equal(compareAttributeValues('5/10', '5/18', 'bestBowling'), 1);
  assert.equal(compareAttributeValues('5/18', '5/10', 'bestBowling'), -1);
  assert.equal(compareAttributeValues('3/25', null, 'bestBowling'), 1);
});

test('playRound awards cards to bottom of winner deck, updates turn, and eliminates 0-card players', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
  ];
  const mockCards = Array.from({ length: 20 }, (_, i) => makeMockCard(`C${i + 1}`, (i + 1) * 100));
  const match = createMatchState(players, mockCards, () => 0);

  // Override decks deterministically: p1 has 1 card (runs 900), p2 has 2 cards (runs 300, 400)
  match.players.get('p1').deck = [makeMockCard('A1', 900)];
  match.players.get('p2').deck = [makeMockCard('B1', 300), makeMockCard('B2', 400)];
  match.currentTurnPlayerId = 'p1';

  const res = playRound(match, 'p1', 'runs', match.roundId);
  assert.equal(res.ok, true);
  assert.equal(res.finished, false);
  assert.equal(res.result.winnerId, 'p1');
  assert.equal(match.currentTurnPlayerId, 'p1');
  // p1 started with 1, played it, won 2 cards -> now has 2 cards at bottom
  assert.deepEqual(
    match.players.get('p1').deck.map((c) => c.id),
    ['A1', 'B1']
  );
  assert.deepEqual(
    match.players.get('p2').deck.map((c) => c.id),
    ['B2']
  );

  // Next round: p1 plays A1 (900) vs p2 plays B2 (400) -> p2 eliminated, p1 wins match!
  const res2 = playRound(match, 'p1', 'runs', match.roundId);
  assert.equal(res2.ok, true);
  assert.equal(res2.finished, true);
  assert.equal(match.status, 'finished');
  assert.equal(match.winnerId, 'p1');
  assert.equal(match.players.get('p2').eliminated, true);
});

test('tie handling puts cards in central pot and resolves in tie-break round', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
    { id: 'p3', name: 'Charlie' },
  ];
  const mockCards = Array.from({ length: 30 }, (_, i) => makeMockCard(`C${i + 1}`, 100));
  const match = createMatchState(players, mockCards, () => 0);

  match.players.get('p1').deck = [makeMockCard('A1', 500), makeMockCard('A2', 800)];
  match.players.get('p2').deck = [makeMockCard('B1', 500), makeMockCard('B2', 200)];
  match.players.get('p3').deck = [makeMockCard('C1', 100), makeMockCard('C2', 999)];
  match.currentTurnPlayerId = 'p1';

  // Round 1: p1 and p2 tie at 500; p3 loses (100)
  const r1 = playRound(match, 'p1', 'runs', match.roundId);
  assert.equal(r1.ok, true);
  assert.equal(r1.result.outcome, 'tie');
  assert.equal(match.status, 'tie_break');
  assert.equal(match.centralPot.length, 3);
  assert.deepEqual(match.activeParticipants, ['p1', 'p2']);
  assert.equal(match.lockedAttribute, 'runs');

  // Cannot switch attribute during tie-break
  const badAttr = playRound(match, 'p1', 'sixes', match.roundId);
  assert.equal(badAttr.ok, false);

  // Round 2 (tie-break): only p1 & p2 participate; p1 wins 800 vs 200 and collects all 5 cards
  const r2 = playRound(match, 'p1', 'runs', match.roundId);
  assert.equal(r2.ok, true);
  assert.equal(r2.result.outcome, 'win');
  assert.equal(r2.result.winnerId, 'p1');
  assert.equal(r2.result.cardsWonCount, 5);
  assert.equal(match.centralPot.length, 0);
  assert.equal(match.players.get('p1').deck.length, 5);
  assert.equal(match.players.get('p3').deck.length, 1); // C2 untouched
});

test('tie-break deck exhaustion resolves deterministically without losing cards', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
  ];
  const mockCards = Array.from({ length: 20 }, (_, i) => makeMockCard(`C${i + 1}`, 100));
  const match = createMatchState(players, mockCards, () => 0);

  match.players.get('p1').deck = [makeMockCard('A1', 500, 120)];
  match.players.get('p2').deck = [makeMockCard('B1', 500, 200)];
  match.currentTurnPlayerId = 'p1';

  const r1 = playRound(match, 'p1', 'runs', match.roundId);
  assert.equal(r1.ok, true);
  assert.equal(r1.finished, true);
  // Bob had 200 matches vs Alice's 120 matches -> Bob wins deterministically
  assert.equal(match.winnerId, 'p2');
  assert.equal(match.players.get('p2').deck.length, 2);
});

test('forfeitDisconnectedPlayer retires cards without transferring to opponents', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
    { id: 'p3', name: 'Charlie' },
  ];
  const match = createMatchState(players, loadMasterCards(), () => 0);
  match.currentTurnPlayerId = 'p2';

  const res = forfeitDisconnectedPlayer(match, 'p2');
  assert.equal(res.changed, true);
  assert.equal(res.finished, false);
  assert.equal(match.players.get('p2').eliminated, true);
  assert.equal(match.players.get('p2').eliminationReason, 'disconnect_timeout');
  assert.equal(match.retiredCards.length, 10);
  assert.equal(match.players.get('p1').deck.length, 10);
  assert.equal(match.players.get('p3').deck.length, 10);
  assert.notEqual(match.currentTurnPlayerId, 'p2');
});

test('resolveTurnTimeout awards round to highest rarity overall rating (Legendary > Epic > Common)', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
    { id: 'p3', name: 'Charlie' },
  ];
  const mockCards = Array.from({ length: 30 }, (_, i) => makeMockCard(`C${i + 1}`, 100));
  const match = createMatchState(players, mockCards, () => 0);

  const commonCard = makeMockCard('A1', 900, 100);
  commonCard.rarity = 'Common';
  const epicCard = makeMockCard('B1', 400, 120);
  epicCard.rarity = 'Epic';
  const legendaryCard = makeMockCard('L1', 500, 150);
  legendaryCard.rarity = 'Legendary';

  match.players.get('p1').deck = [commonCard, makeMockCard('A2', 100)];
  match.players.get('p2').deck = [epicCard, makeMockCard('B2', 100)];
  match.players.get('p3').deck = [legendaryCard, makeMockCard('L2', 100)];

  const res = resolveTurnTimeout(match, match.roundId);
  assert.equal(res.ok, true);
  assert.equal(res.result.isTimeoutWin, true);
  assert.equal(res.result.winnerId, 'p3');
  assert.equal(res.result.cardsWonCount, 3);
  assert.equal(match.currentTurnPlayerId, 'p3');
});

test('maxRounds enforces 60/70/75 round caps for 3/4/5 players and crowns player with most cards', () => {
  const master = loadMasterCards();
  const makePlayers = (n) => Array.from({ length: n }, (_, i) => ({ id: `p${i + 1}`, name: `P${i + 1}` }));

  assert.equal(createMatchState(makePlayers(2), master).maxRounds, null);
  assert.equal(createMatchState(makePlayers(3), master).maxRounds, 60);
  assert.equal(createMatchState(makePlayers(4), master).maxRounds, 70);
  assert.equal(createMatchState(makePlayers(5), master).maxRounds, 75);

  // Simulate reaching round 60 in a 3-player match
  const match = createMatchState(makePlayers(3), master, () => 0);
  match.roundNumber = 60;
  match.players.get('p1').deck = Array.from({ length: 5 }, (_, i) => makeMockCard(`A${i}`, 100));
  match.players.get('p2').deck = Array.from({ length: 15 }, (_, i) => makeMockCard(`B${i}`, 900));
  match.players.get('p3').deck = Array.from({ length: 10 }, (_, i) => makeMockCard(`C${i}`, 200));
  match.currentTurnPlayerId = 'p2';

  const res = playRound(match, 'p2', 'runs', match.roundId);
  assert.equal(res.ok, true);
  assert.equal(res.finished, true);
  assert.equal(match.status, 'finished');
  assert.equal(match.finishReason, 'max_rounds');
  assert.equal(match.winnerId, 'p2');
});

test('Counter-Challenge allows 1-time attribute steal during 5s window, extends once, and blocks reuse', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
  ];
  const master = loadMasterCards();
  const match = createMatchState(players, master, () => 0);
  match.currentTurnPlayerId = 'p1';
  // Consume p2's swapToken so only Counter-Challenge keeps window open in round 1
  match.players.get('p2').swapTokens = 0;

  const winRes = openChallengeWindow(match, 'p1', 'runs', match.roundId);
  assert.equal(winRes.ok, true);
  assert.equal(winRes.immediate, false);
  assert.equal(match.status, 'challenge_window');

  // Caller cannot counter their own call
  const selfCounter = submitCounterChallenge(match, 'p1', 'wickets', match.roundId);
  assert.equal(selfCounter.ok, false);

  // Opponent counters to 'wickets' — extends window once and updates pending attribute
  const counterRes = submitCounterChallenge(match, 'p2', 'wickets', match.roundId);
  assert.equal(counterRes.ok, true);
  assert.equal(counterRes.counteredBy.playerId, 'p2');
  assert.equal(match.pendingChallenge.attribute, 'wickets');
  assert.equal(match.pendingChallenge.extended, true);
  assert.equal(match.players.get('p2').counterTokens, 0);

  // Resolve window -> round plays with 'wickets'
  const resolved = resolveChallengeWindowTimeout(match, match.roundId);
  assert.equal(resolved.ok, true);
  assert.equal(resolved.result.attribute, 'wickets');
  assert.equal(resolved.result.counteredBy.playerId, 'p2');

  // Next round: p2 has 0 counterTokens & 0 swapTokens -> if p1 calls, resolves immediately
  if (!resolved.finished) {
    match.currentTurnPlayerId = 'p1';
    const immediateRes = openChallengeWindow(match, 'p1', 'matches', match.roundId);
    assert.equal(immediateRes.ok, true);
    assert.equal(immediateRes.immediate, true);

    // If p2 calls, p1 still has 1 token so challenge window opens and times out cleanly
    if (!immediateRes.finished) {
      match.currentTurnPlayerId = 'p2';
      const w2 = openChallengeWindow(match, 'p2', 'runs', match.roundId);
      assert.equal(w2.immediate, false);
      const timeoutRes = resolveChallengeWindowTimeout(match, match.roundId);
      assert.equal(timeoutRes.ok, true);
      assert.equal(timeoutRes.result.attribute, 'runs');
    }
  }
});

test('Card Swap moves 1st card to bottom, brings 2nd card to top, and is disabled in tie_break', () => {
  const players = [
    { id: 'p1', name: 'Alice' },
    { id: 'p2', name: 'Bob' },
  ];
  const master = loadMasterCards();
  const match = createMatchState(players, master, () => 0);
  match.currentTurnPlayerId = 'p1';

  const p2First = match.players.get('p2').deck[0];
  const p2Second = match.players.get('p2').deck[1];
  const p2DeckLen = match.players.get('p2').deck.length;

  const w1 = openChallengeWindow(match, 'p1', 'runs', match.roundId);
  assert.equal(w1.ok, true);
  assert.equal(w1.immediate, false);

  const swapRes = submitCardSwap(match, 'p2', match.roundId);
  assert.equal(swapRes.ok, true);
  assert.equal(swapRes.swappedBy.playerId, 'p2');
  assert.equal(match.players.get('p2').swapTokens, 0);
  assert.equal(match.players.get('p2').deck.length, p2DeckLen);
  assert.equal(match.players.get('p2').deck[0].id, p2Second.id);
  assert.equal(match.players.get('p2').deck[p2DeckLen - 1].id, p2First.id);
  assert.equal(match.pendingChallenge.extended, true);

  // Reuse blocked
  const reuseRes = submitCardSwap(match, 'p2', match.roundId);
  assert.equal(reuseRes.ok, false);

  const resolved = resolveChallengeWindowTimeout(match, match.roundId);
  assert.equal(resolved.ok, true);
  // Bob's revealed card should be p2Second (not p2First)
  const bobRevealed = resolved.result.revealed.find((r) => r.playerId === 'p2');
  assert.equal(bobRevealed.card.id, p2Second.id);

  // Tie-break disables both Counter-Challenge and Card Swap (resolves immediately)
  if (!resolved.finished) {
    match.status = 'tie_break';
    match.lockedAttribute = 'runs';
    match.currentTurnPlayerId = 'p1';
    const tbRes = openChallengeWindow(match, 'p1', 'runs', match.roundId);
    assert.equal(tbRes.ok, true);
    assert.equal(tbRes.immediate, true);
  }
});
