import crypto from 'node:crypto';
import {
  CARDS_PER_PLAYER,
  CHALLENGE_EXTENSION_MS,
  CHALLENGE_WINDOW_MS,
  MAX_ROUNDS_BY_PLAYER_COUNT,
  RARITY_RANK,
  TURN_DURATION_MS,
  VALID_ATTRIBUTE_KEYS,
} from './constants.js';
import { dealDecks, loadMasterCards } from './deck.js';

/**
 * Parses best bowling string "W/R" into { wickets, runs }.
 */
export function parseBestBowling(val) {
  if (typeof val !== 'string') return null;
  const m = val.trim().match(/^(\d+)\/(\d+)$/);
  if (!m) return null;
  return { wickets: Number(m[1]), runs: Number(m[2]) };
}

/**
 * Compares two attribute values.
 * - For `economy`: LOWER verified number wins (`a < b` => 1).
 * - For `bestBowling`: higher wickets wins, then fewer runs conceded.
 * - For all other stats: higher verified number wins.
 * - Verified values always beat unavailable (`null`) values.
 */
export function compareAttributeValues(a, b, attributeKey = null) {
  if (attributeKey === 'bestBowling') {
    const bbA = parseBestBowling(a);
    const bbB = parseBestBowling(b);
    if (bbA && bbB) {
      if (bbA.wickets !== bbB.wickets) return bbA.wickets > bbB.wickets ? 1 : -1;
      if (bbA.runs !== bbB.runs) return bbA.runs < bbB.runs ? 1 : -1;
      return 0;
    }
    if (bbA && !bbB) return 1;
    if (!bbA && bbB) return -1;
    return 0;
  }

  const aValid = typeof a === 'number' && !Number.isNaN(a);
  const bValid = typeof b === 'number' && !Number.isNaN(b);

  if (aValid && bValid) {
    if (attributeKey === 'economy') {
      if (a < b) return 1;
      if (a > b) return -1;
      return 0;
    }
    if (a > b) return 1;
    if (a < b) return -1;
    return 0;
  }
  if (aValid && !bValid) return 1;
  if (!aValid && bValid) return -1;
  return 0;
}

function createRoundId() {
  return crypto.randomUUID();
}

export function getRevealDurationMs(participantCount) {
  return Math.max(1, participantCount) * 2400 + 1500 + 3600;
}

export function createMatchState(players, masterCards = loadMasterCards(), rng = Math.random) {
  if (players.length < 2) {
    throw new Error('At least 2 players are required to start a match');
  }

  const playerIds = players.map((p) => p.id);
  const { decks, unusedCount } = dealDecks(playerIds, masterCards, CARDS_PER_PLAYER, rng);

  const firstIndex = Math.floor(rng() * playerIds.length);
  const currentTurnPlayerId = playerIds[firstIndex];

  const playerStateMap = new Map();
  players.forEach((p, idx) => {
    playerStateMap.set(p.id, {
      id: p.id,
      name: p.name,
      seatIndex: idx,
      deck: decks.get(p.id),
      eliminated: false,
      eliminationReason: null,
      eliminationOrder: null,
      counterTokens: 1,
      swapTokens: 1,
      roundsWon: 0,
      cardsCollected: 0,
      topCard: null,
    });
  });

  return {
    status: 'playing', // 'playing' | 'tie_break' | 'finished'
    roundNumber: 1,
    roundId: createRoundId(),
    revealEndsAt: Date.now(),
    turnDeadline: Date.now() + TURN_DURATION_MS,
    currentTurnPlayerId,
    activeParticipants: [...playerIds],
    lockedAttribute: null,
    pendingChallenge: null,
    centralPot: [], // Array of { card, ownerId }
    retiredCards: [], // Cards from disconnect-forfeited players (never transferred)
    lastRoundResult: null,
    roundHistory: [],
    players: playerStateMap,
    maxRounds: MAX_ROUNDS_BY_PLAYER_COUNT[players.length] || null,
    finishReason: null,
    eliminationCount: 0,
    winnerId: null,
    unusedCount,
    startedAt: Date.now(),
    finishedAt: null,
  };
}

function markPlayerEliminated(match, player, reason) {
  if (player.eliminated) return null;
  match.eliminationCount = (match.eliminationCount || 0) + 1;
  player.eliminated = true;
  player.eliminationReason = reason;
  player.eliminationOrder = match.eliminationCount;
  return {
    playerId: player.id,
    playerName: player.name,
    reason,
    eliminationOrder: player.eliminationOrder,
  };
}

function updateTopCard(player, cards) {
  for (const c of cards) {
    if (!c) continue;
    if (!player.topCard) {
      player.topCard = c;
      continue;
    }
    const cur = computeOverallRating(player.topCard);
    const next = computeOverallRating(c);
    if (
      next.rarityScore > cur.rarityScore ||
      (next.rarityScore === cur.rarityScore && next.matches > cur.matches)
    ) {
      player.topCard = c;
    }
  }
}

function rankActiveByMostCards(activePlayers) {
  return [...activePlayers].sort((a, b) => {
    if (b.deck.length !== a.deck.length) return b.deck.length - a.deck.length;
    if (b.roundsWon !== a.roundsWon) return b.roundsWon - a.roundsWon;
    if (b.cardsCollected !== a.cardsCollected) return b.cardsCollected - a.cardsCollected;
    return a.seatIndex - b.seatIndex;
  });
}

function finalizeIfMaxRoundsReached(match, remainingActive) {
  if (!match.maxRounds || match.roundNumber < match.maxRounds) {
    return false;
  }
  const ranked = rankActiveByMostCards(remainingActive);
  match.status = 'finished';
  match.finishReason = 'max_rounds';
  match.winnerId = ranked[0]?.id || null;
  match.finishedAt = Date.now();
  return true;
}

export function getActivePlayers(match) {
  return Array.from(match.players.values()).filter((p) => !p.eliminated);
}

/**
 * Extends the active challenge/swap window once (+3s) so other players can react
 * without letting the window drag on indefinitely.
 */
function extendChallengeWindowOnce(pending) {
  if (!pending.extended) {
    pending.deadline = Math.max(pending.deadline, Date.now() + CHALLENGE_EXTENSION_MS);
    pending.extended = true;
  }
}

/**
 * Opens a 5-second Tactical Window (Counter-Challenge & Card Swap) when the turn player
 * selects an attribute. If no other active participant has a Counter or Swap token left
 * (or during tie-break), resolves the round immediately without waiting.
 */
export function openChallengeWindow(match, actingPlayerId, attributeKey, expectedRoundId = null) {
  if (match.status === 'finished') {
    return { ok: false, error: 'Match has already finished' };
  }
  if (match.status === 'challenge_window') {
    return { ok: false, error: 'A challenge window is already open' };
  }
  if (expectedRoundId && expectedRoundId !== match.roundId) {
    return { ok: false, error: 'Stale or duplicate round action' };
  }
  if (match.currentTurnPlayerId !== actingPlayerId) {
    return { ok: false, error: 'It is not your turn' };
  }
  if (!VALID_ATTRIBUTE_KEYS.has(attributeKey)) {
    return { ok: false, error: 'Invalid attribute selected' };
  }
  if (match.status === 'tie_break') {
    return { ...playRound(match, actingPlayerId, attributeKey, expectedRoundId), immediate: true };
  }

  const eligibleOpponents = match.activeParticipants
    .map((id) => match.players.get(id))
    .filter(
      (p) =>
        p &&
        !p.eliminated &&
        p.deck.length > 0 &&
        p.id !== actingPlayerId &&
        (p.counterTokens > 0 || (p.swapTokens > 0 && p.deck.length >= 2))
    );

  if (eligibleOpponents.length === 0) {
    return { ...playRound(match, actingPlayerId, attributeKey, expectedRoundId), immediate: true };
  }

  const callerName = match.players.get(actingPlayerId)?.name || 'Player';
  match.status = 'challenge_window';
  match.pendingChallenge = {
    roundId: match.roundId,
    callerId: actingPlayerId,
    callerName,
    attribute: attributeKey,
    deadline: Date.now() + CHALLENGE_WINDOW_MS,
    extended: false,
    counteredBy: null,
    swappedPlayerIds: [],
  };

  return {
    ok: true,
    immediate: false,
    pendingChallenge: match.pendingChallenge,
  };
}

/**
 * Allows an eligible opponent to spend their 1-time Counter Token to override the attribute
 * during the 5-second pre-reveal window. Extends the window once (+3s) so others can react.
 */
export function submitCounterChallenge(match, challengerId, newAttribute, expectedRoundId = null) {
  if (match.status !== 'challenge_window' || !match.pendingChallenge) {
    return { ok: false, error: 'No active Counter-Challenge window' };
  }
  if (expectedRoundId && expectedRoundId !== match.pendingChallenge.roundId) {
    return { ok: false, error: 'Challenge window has already closed' };
  }
  if (!VALID_ATTRIBUTE_KEYS.has(newAttribute)) {
    return { ok: false, error: 'Invalid attribute selected' };
  }
  const pending = match.pendingChallenge;
  if (pending.counteredBy) {
    return { ok: false, error: 'This round has already been counter-challenged' };
  }
  if (challengerId === pending.callerId) {
    return { ok: false, error: 'You cannot counter your own selection' };
  }
  if (!match.activeParticipants.includes(challengerId)) {
    return { ok: false, error: 'You are not an active participant in this round' };
  }
  const challenger = match.players.get(challengerId);
  if (!challenger || challenger.eliminated || challenger.deck.length === 0) {
    return { ok: false, error: 'Eliminated players cannot counter-challenge' };
  }
  if (challenger.counterTokens <= 0) {
    return { ok: false, error: 'You have already used your Counter-Challenge token' };
  }
  if (newAttribute === pending.attribute) {
    return { ok: false, error: 'Choose a different attribute to counter-challenge' };
  }

  challenger.counterTokens -= 1;
  const counteredBy = {
    playerId: challenger.id,
    playerName: challenger.name,
    originalAttribute: pending.attribute,
    newAttribute,
  };

  pending.attribute = newAttribute;
  pending.counteredBy = counteredBy;
  extendChallengeWindowOnce(pending);

  return {
    ok: true,
    counteredBy,
    pendingChallenge: pending,
  };
}

/**
 * Allows an active player with >= 2 cards to spend their 1-time Swap Token during the
 * pre-reveal window, moving their top card to the bottom and bringing their 2nd card to top.
 */
export function submitCardSwap(match, playerId, expectedRoundId = null) {
  if (match.status !== 'challenge_window' || !match.pendingChallenge) {
    return { ok: false, error: 'Card Swap is only available during the pre-reveal window' };
  }
  const pending = match.pendingChallenge;
  if (expectedRoundId && expectedRoundId !== pending.roundId) {
    return { ok: false, error: 'Challenge window has already closed' };
  }
  if (!match.activeParticipants.includes(playerId)) {
    return { ok: false, error: 'You are not an active participant in this round' };
  }
  const player = match.players.get(playerId);
  if (!player || player.eliminated || player.deck.length === 0) {
    return { ok: false, error: 'Eliminated players cannot swap cards' };
  }
  if (player.swapTokens <= 0) {
    return { ok: false, error: 'You have already used your 1-time Card Swap token' };
  }
  if (player.deck.length < 2) {
    return { ok: false, error: 'You need at least 2 cards to swap your top card' };
  }
  if (pending.swappedPlayerIds.includes(playerId)) {
    return { ok: false, error: 'You already swapped your card this round' };
  }

  player.swapTokens -= 1;
  const oldTop = player.deck.shift();
  player.deck.push(oldTop);
  pending.swappedPlayerIds.push(playerId);
  extendChallengeWindowOnce(pending);

  return {
    ok: true,
    swappedBy: {
      playerId: player.id,
      playerName: player.name,
    },
    pendingChallenge: pending,
  };
}

/**
 * Resolves the pending round at the end of the 5-second tactical window.
 */
export function resolveChallengeWindowTimeout(match, expectedRoundId = null) {
  if (match.status !== 'challenge_window' || !match.pendingChallenge) {
    return { ok: false, error: 'No pending challenge window' };
  }
  if (expectedRoundId && expectedRoundId !== match.pendingChallenge.roundId) {
    return { ok: false, error: 'Stale challenge timeout' };
  }
  const pending = match.pendingChallenge;
  match.pendingChallenge = null;
  match.status = 'playing';
  return playRound(match, pending.callerId, pending.attribute, pending.roundId, pending.counteredBy || null);
}

/**
 * Resolves a round when the current turn player selects an attribute
 * (or when a tie-break round is triggered with the locked attribute).
 */
export function playRound(match, actingPlayerId, attributeKey, expectedRoundId = null, counteredBy = null) {
  if (match.status === 'finished') {
    return { ok: false, error: 'Match has already finished' };
  }
  if (expectedRoundId && expectedRoundId !== match.roundId) {
    return { ok: false, error: 'Stale or duplicate round action' };
  }
  if (match.currentTurnPlayerId !== actingPlayerId) {
    return { ok: false, error: 'It is not your turn' };
  }
  if (!VALID_ATTRIBUTE_KEYS.has(attributeKey)) {
    return { ok: false, error: 'Invalid attribute selected' };
  }
  if (match.status === 'tie_break' && match.lockedAttribute && attributeKey !== match.lockedAttribute) {
    return { ok: false, error: `Tie-break must compare ${match.lockedAttribute}` };
  }

  const participants = match.activeParticipants
    .map((id) => match.players.get(id))
    .filter((p) => p && !p.eliminated && p.deck.length > 0);

  if (participants.length === 0) {
    return { ok: false, error: 'No active participants with cards' };
  }

  // Draw top card from each participant
  const revealed = [];
  for (const player of participants) {
    const topCard = player.deck.shift();
    revealed.push({
      playerId: player.id,
      playerName: player.name,
      card: topCard,
      value: topCard.stats[attributeKey] ?? null,
    });
  }

  // Find highest (or lowest for economy) value among revealed cards
  let bestEntries = [revealed[0]];
  for (let i = 1; i < revealed.length; i += 1) {
    const cmp = compareAttributeValues(revealed[i].value, bestEntries[0].value, attributeKey);
    if (cmp > 0) {
      bestEntries = [revealed[i]];
    } else if (cmp === 0) {
      bestEntries.push(revealed[i]);
    }
  }

  const potAdditions = revealed.map((r) => ({ card: r.card, ownerId: r.playerId }));
  const totalPotEntries = [...match.centralPot, ...potAdditions];

  // Case 1: Single clear winner
  if (bestEntries.length === 1) {
    const winnerEntry = bestEntries[0];
    const winner = match.players.get(winnerEntry.playerId);
    const wonCards = totalPotEntries.map((item) => item.card);

    // Place collected cards at the bottom of winner's deck
    winner.deck.push(...wonCards);
    winner.roundsWon += 1;
    winner.cardsCollected += wonCards.length;
    updateTopCard(winner, wonCards);
    match.centralPot = [];
    match.lockedAttribute = null;

    // Check eliminations (players with 0 cards)
    const newlyEliminated = [];
    for (const player of match.players.values()) {
      if (!player.eliminated && player.deck.length === 0) {
        const elim = markPlayerEliminated(match, player, 'out_of_cards');
        if (elim) newlyEliminated.push(elim);
      }
    }

    const remainingActive = getActivePlayers(match);
    const roundSummary = {
      roundNumber: match.roundNumber,
      roundId: match.roundId,
      attribute: attributeKey,
      counteredBy,
      selectedByPlayerId: actingPlayerId,
      selectedByPlayerName: match.players.get(actingPlayerId)?.name || 'Player',
      isTieBreak: match.status === 'tie_break',
      revealed: revealed.map((r) => ({
        playerId: r.playerId,
        playerName: r.playerName,
        card: r.card,
        value: r.value,
      })),
      outcome: 'win',
      winnerId: winner.id,
      winnerName: winner.name,
      cardsWonCount: wonCards.length,
      eliminated: newlyEliminated,
    };

    match.lastRoundResult = roundSummary;
    match.roundHistory.push(roundSummary);

    if (remainingActive.length <= 1) {
      match.status = 'finished';
      match.finishReason = 'last_player_standing';
      match.winnerId = remainingActive.length === 1 ? remainingActive[0].id : winner.id;
      match.finishedAt = Date.now();
      return { ok: true, result: roundSummary, finished: true };
    }

    if (finalizeIfMaxRoundsReached(match, remainingActive)) {
      return { ok: true, result: roundSummary, finished: true };
    }

    // Winner leads next round (start 30s turn timer AFTER reveal presentation ends)
    const revealMs = getRevealDurationMs(revealed.length);
    match.status = 'playing';
    match.roundNumber += 1;
    match.roundId = createRoundId();
    match.revealEndsAt = Date.now() + revealMs;
    match.turnDeadline = match.revealEndsAt + TURN_DURATION_MS;
    match.currentTurnPlayerId = winner.id;
    match.activeParticipants = remainingActive.map((p) => p.id);

    return { ok: true, result: roundSummary, finished: false };
  }

  // Case 2: Tie between 2 or more players
  match.centralPot = totalPotEntries;
  match.lockedAttribute = attributeKey;

  const tiedIds = bestEntries.map((b) => b.playerId);

  // Eliminate any non-tied or tied players who now have 0 cards
  const newlyEliminated = [];
  for (const player of match.players.values()) {
    if (!player.eliminated && player.deck.length === 0) {
      const elim = markPlayerEliminated(match, player, 'out_of_cards');
      if (elim) newlyEliminated.push(elim);
    }
  }

  // Check which tied players still have cards to continue the tie-break
  const eligibleTied = tiedIds
    .map((id) => match.players.get(id))
    .filter((p) => p && !p.eliminated && p.deck.length > 0);

  // Edge case A: Only 1 tied player still has cards -> they win the pot immediately
  if (eligibleTied.length === 1) {
    const soleSurvivor = eligibleTied[0];
    const wonCards = match.centralPot.map((item) => item.card);
    soleSurvivor.deck.push(...wonCards);
    soleSurvivor.roundsWon += 1;
    soleSurvivor.cardsCollected += wonCards.length;
    match.centralPot = [];
    match.lockedAttribute = null;

    const remainingActive = getActivePlayers(match);
    const roundSummary = {
      roundNumber: match.roundNumber,
      roundId: match.roundId,
      attribute: attributeKey,
      counteredBy,
      selectedByPlayerId: actingPlayerId,
      selectedByPlayerName: match.players.get(actingPlayerId)?.name || 'Player',
      isTieBreak: true,
      revealed,
      outcome: 'win',
      winnerId: soleSurvivor.id,
      winnerName: soleSurvivor.name,
      cardsWonCount: wonCards.length,
      eliminated: newlyEliminated,
      note: 'Other tied players ran out of cards during tie-break',
    };

    match.lastRoundResult = roundSummary;
    match.roundHistory.push(roundSummary);

    if (remainingActive.length <= 1) {
      match.status = 'finished';
      match.winnerId = soleSurvivor.id;
      match.finishedAt = Date.now();
      return { ok: true, result: roundSummary, finished: true };
    }

    const revealMs = getRevealDurationMs(revealed.length);
    match.status = 'playing';
    match.roundNumber += 1;
    match.roundId = createRoundId();
    match.revealEndsAt = Date.now() + revealMs;
    match.turnDeadline = match.revealEndsAt + TURN_DURATION_MS;
    match.currentTurnPlayerId = soleSurvivor.id;
    match.activeParticipants = remainingActive.map((p) => p.id);
    return { ok: true, result: roundSummary, finished: false };
  }

  // Edge case B: 0 tied players have cards left -> deterministic resolution
  // Award pot to the tied player whose last revealed card has highest IPL matches (experience),
  // breaking ties by lowest seatIndex.
  if (eligibleTied.length === 0) {
    const sortedBest = [...bestEntries].sort((a, b) => {
      const mA = typeof a.card.stats.matches === 'number' ? a.card.stats.matches : -1;
      const mB = typeof b.card.stats.matches === 'number' ? b.card.stats.matches : -1;
      if (mB !== mA) return mB - mA;
      return match.players.get(a.playerId).seatIndex - match.players.get(b.playerId).seatIndex;
    });

    const fallbackWinner = match.players.get(sortedBest[0].playerId);
    const wonCards = match.centralPot.map((item) => item.card);
    fallbackWinner.eliminated = false;
    fallbackWinner.eliminationReason = null;
    fallbackWinner.deck.push(...wonCards);
    fallbackWinner.roundsWon += 1;
    fallbackWinner.cardsCollected += wonCards.length;
    match.centralPot = [];
    match.lockedAttribute = null;

    const remainingActive = getActivePlayers(match);
    const roundSummary = {
      roundNumber: match.roundNumber,
      roundId: match.roundId,
      attribute: attributeKey,
      counteredBy,
      selectedByPlayerId: actingPlayerId,
      selectedByPlayerName: match.players.get(actingPlayerId)?.name || 'Player',
      isTieBreak: true,
      revealed,
      outcome: 'win',
      winnerId: fallbackWinner.id,
      winnerName: fallbackWinner.name,
      cardsWonCount: wonCards.length,
      eliminated: newlyEliminated.filter((e) => e.playerId !== fallbackWinner.id),
      note: 'All tied players exhausted decks; pot awarded deterministically by IPL experience (matches)',
    };

    match.lastRoundResult = roundSummary;
    match.roundHistory.push(roundSummary);

    if (remainingActive.length <= 1) {
      match.status = 'finished';
      match.winnerId = fallbackWinner.id;
      match.finishedAt = Date.now();
      return { ok: true, result: roundSummary, finished: true };
    }

    const revealMs = getRevealDurationMs(revealed.length);
    match.status = 'playing';
    match.roundNumber += 1;
    match.roundId = createRoundId();
    match.revealEndsAt = Date.now() + revealMs;
    match.turnDeadline = match.revealEndsAt + TURN_DURATION_MS;
    match.currentTurnPlayerId = fallbackWinner.id;
    match.activeParticipants = remainingActive.map((p) => p.id);
    return { ok: true, result: roundSummary, finished: false };
  }

  const remainingActive = getActivePlayers(match);
  if (finalizeIfMaxRoundsReached(match, remainingActive)) {
    const tieFinishSummary = {
      roundNumber: match.roundNumber,
      roundId: match.roundId,
      attribute: attributeKey,
      selectedByPlayerId: actingPlayerId,
      selectedByPlayerName: match.players.get(actingPlayerId)?.name || 'Player',
      isTieBreak: match.status === 'tie_break',
      revealed,
      outcome: 'win',
      winnerId: match.winnerId,
      winnerName: match.players.get(match.winnerId)?.name || 'Winner',
      cardsWonCount: 0,
      eliminated: newlyEliminated,
      note: 'Max rounds reached; winner determined by most cards held',
    };
    match.lastRoundResult = tieFinishSummary;
    match.roundHistory.push(tieFinishSummary);
    return { ok: true, result: tieFinishSummary, finished: true };
  }

  // Normal tie-break continuation: 2+ tied players have cards
  const roundSummary = {
    roundNumber: match.roundNumber,
    roundId: match.roundId,
    attribute: attributeKey,
    selectedByPlayerId: actingPlayerId,
    selectedByPlayerName: match.players.get(actingPlayerId)?.name || 'Player',
    isTieBreak: match.status === 'tie_break',
    revealed,
    outcome: 'tie',
    tiedPlayerIds: eligibleTied.map((p) => p.id),
    tiedPlayerNames: eligibleTied.map((p) => p.name),
    potSize: match.centralPot.length,
    eliminated: newlyEliminated,
  };

  const revealMs = getRevealDurationMs(revealed.length);
  match.status = 'tie_break';
  match.roundNumber += 1;
  match.roundId = createRoundId();
  match.revealEndsAt = Date.now() + revealMs;
  match.turnDeadline = match.revealEndsAt + TURN_DURATION_MS;
  match.activeParticipants = eligibleTied.map((p) => p.id);
  // Keep turn with currentTurnPlayerId if they are still in eligibleTied, else first eligibleTied
  if (!eligibleTied.some((p) => p.id === match.currentTurnPlayerId)) {
    match.currentTurnPlayerId = eligibleTied[0].id;
  }
  match.lastRoundResult = roundSummary;
  match.roundHistory.push(roundSummary);

  return { ok: true, result: roundSummary, finished: false };
}

/**
 * Computes a card's overall rating score for turn-timeout resolution:
 * Rarity tier (Legendary: 4, Epic: 3, Rare: 2, Common: 1) is primary,
 * followed by IPL experience (matches) and career impact (runs + wickets * 25).
 */
export function computeOverallRating(card) {
  const rarityScore = RARITY_RANK[card?.rarity] || 1;
  const matches = typeof card?.stats?.matches === 'number' ? card.stats.matches : 0;
  const runs = typeof card?.stats?.runs === 'number' ? card.stats.runs : 0;
  const wickets = typeof card?.stats?.wickets === 'number' ? card.stats.wickets : 0;
  return {
    rarityScore,
    matches,
    impact: runs + wickets * 25,
  };
}

/**
 * Resolves a round when the current turn player fails to pick an attribute in time.
 * Winner is determined by highest Overall Rating (Legendary > Epic > Rare > Common,
 * breaking ties by matches, then career impact, then seat order).
 */
export function resolveTurnTimeout(match, expectedRoundId) {
  if (match.status === 'finished') return { ok: false, error: 'Match finished' };
  if (expectedRoundId && expectedRoundId !== match.roundId) {
    return { ok: false, error: 'Stale turn timeout' };
  }

  const participants = match.activeParticipants
    .map((id) => match.players.get(id))
    .filter((p) => p && !p.eliminated && p.deck.length > 0);

  if (participants.length === 0) return { ok: false, error: 'No active participants' };

  const revealed = participants.map((player) => {
    const topCard = player.deck.shift();
    return {
      playerId: player.id,
      playerName: player.name,
      card: topCard,
      rating: computeOverallRating(topCard),
      value: topCard.rarity,
    };
  });

  const sorted = [...revealed].sort((a, b) => {
    if (b.rating.rarityScore !== a.rating.rarityScore) {
      return b.rating.rarityScore - a.rating.rarityScore;
    }
    if (b.rating.matches !== a.rating.matches) {
      return b.rating.matches - a.rating.matches;
    }
    if (b.rating.impact !== a.rating.impact) {
      return b.rating.impact - a.rating.impact;
    }
    return match.players.get(a.playerId).seatIndex - match.players.get(b.playerId).seatIndex;
  });

  const winnerEntry = sorted[0];
  const winner = match.players.get(winnerEntry.playerId);
  const totalPotEntries = [
    ...match.centralPot,
    ...revealed.map((r) => ({ card: r.card, ownerId: r.playerId })),
  ];
  const wonCards = totalPotEntries.map((item) => item.card);

  winner.deck.push(...wonCards);
  winner.roundsWon += 1;
  winner.cardsCollected += wonCards.length;
  updateTopCard(winner, wonCards);
  match.centralPot = [];
  match.lockedAttribute = null;

  const newlyEliminated = [];
  for (const player of match.players.values()) {
    if (!player.eliminated && player.deck.length === 0) {
      const elim = markPlayerEliminated(match, player, 'out_of_cards');
      if (elim) newlyEliminated.push(elim);
    }
  }

  const remainingActive = getActivePlayers(match);
  const roundSummary = {
    roundNumber: match.roundNumber,
    roundId: match.roundId,
    attribute: 'overallRating',
    isTimeoutWin: true,
    isTieBreak: false,
    revealed: revealed.map((r) => ({
      playerId: r.playerId,
      playerName: r.playerName,
      card: r.card,
      value: r.value,
    })),
    outcome: 'win',
    winnerId: winner.id,
    winnerName: winner.name,
    cardsWonCount: wonCards.length,
    eliminated: newlyEliminated,
  };

  match.lastRoundResult = roundSummary;
  match.roundHistory.push(roundSummary);

  if (remainingActive.length <= 1) {
    match.status = 'finished';
    match.finishReason = 'last_player_standing';
    match.winnerId = remainingActive.length === 1 ? remainingActive[0].id : winner.id;
    match.finishedAt = Date.now();
    return { ok: true, result: roundSummary, finished: true };
  }

  if (finalizeIfMaxRoundsReached(match, remainingActive)) {
    return { ok: true, result: roundSummary, finished: true };
  }

  const revealMs = getRevealDurationMs(revealed.length);
  match.status = 'playing';
  match.roundNumber += 1;
  match.roundId = createRoundId();
  match.revealEndsAt = Date.now() + revealMs;
  match.turnDeadline = match.revealEndsAt + TURN_DURATION_MS;
  match.currentTurnPlayerId = winner.id;
  match.activeParticipants = remainingActive.map((p) => p.id);

  return { ok: true, result: roundSummary, finished: false };
}

/**
 * Deterministic 60s disconnect timeout policy:
 * - Never transfers the disconnected player's cards to opponents.
 * - Retires their remaining deck from the match.
 * - Marks them eliminated with reason 'disconnect_timeout'.
 * - Advances turn if needed, or finishes match if <= 1 active player remains.
 */
export function forfeitDisconnectedPlayer(match, playerId) {
  const player = match.players.get(playerId);
  if (!player || player.eliminated || match.status === 'finished') {
    return { changed: false };
  }

  if (player.deck.length > 0) {
    match.retiredCards.push(...player.deck);
    player.deck = [];
  }
  markPlayerEliminated(match, player, 'disconnect_timeout');

  match.activeParticipants = match.activeParticipants.filter((id) => id !== playerId);
  const remainingActive = getActivePlayers(match);

  if (remainingActive.length <= 1) {
    match.status = 'finished';
    match.winnerId = remainingActive.length === 1 ? remainingActive[0].id : null;
    match.finishedAt = Date.now();
    return { changed: true, finished: true, winnerId: match.winnerId };
  }

  if (match.currentTurnPlayerId === playerId) {
    match.currentTurnPlayerId =
      match.activeParticipants.length > 0 ? match.activeParticipants[0] : remainingActive[0].id;
    match.roundId = createRoundId();
  }

  // If a tie-break was down to 1 active participant, resolve pot to them
  if (match.status === 'tie_break' && match.activeParticipants.length === 1 && match.centralPot.length > 0) {
    const sole = match.players.get(match.activeParticipants[0]);
    const wonCards = match.centralPot.map((item) => item.card);
    sole.deck.push(...wonCards);
    sole.roundsWon += 1;
    sole.cardsCollected += wonCards.length;
    match.centralPot = [];
    match.lockedAttribute = null;
    match.status = 'playing';
    match.activeParticipants = remainingActive.map((p) => p.id);
    match.currentTurnPlayerId = sole.id;
    match.roundId = createRoundId();
  }

  return { changed: true, finished: false };
}

/**
 * Builds a sanitized state snapshot for a specific player.
 * Never exposes opponents' hidden deck cards!
 */
export function serializeMatchForPlayer(match, viewerPlayerId) {
  const viewer = match.players.get(viewerPlayerId);
  const playersList = Array.from(match.players.values())
    .sort((a, b) => a.seatIndex - b.seatIndex)
    .map((p) => ({
      id: p.id,
      name: p.name,
      seatIndex: p.seatIndex,
      cardCount: p.deck.length,
      eliminated: p.eliminated,
      eliminationReason: p.eliminationReason,
      eliminationOrder: p.eliminationOrder,
      counterTokens: p.counterTokens,
      swapTokens: p.swapTokens,
      roundsWon: p.roundsWon,
      cardsCollected: p.cardsCollected,
      topCard: p.topCard,
    }));

  return {
    status: match.status,
    roundNumber: match.roundNumber,
    maxRounds: match.maxRounds,
    finishReason: match.finishReason,
    roundId: match.roundId,
    revealEndsAt: match.revealEndsAt || 0,
    turnDeadline: match.turnDeadline,
    currentTurnPlayerId: match.currentTurnPlayerId,
    activeParticipants: match.activeParticipants,
    lockedAttribute: match.lockedAttribute,
    pendingChallenge: match.pendingChallenge,
    centralPotCount: match.centralPot.length,
    retiredCardsCount: match.retiredCards.length,
    unusedCount: match.unusedCount,
    winnerId: match.winnerId,
    players: playersList,
    myTopCard: viewer && !viewer.eliminated && viewer.deck.length > 0 ? viewer.deck[0] : null,
    myDeck: viewer && !viewer.eliminated ? viewer.deck : [],
    myCardCount: viewer ? viewer.deck.length : 0,
    lastRoundResult: match.lastRoundResult,
    totalRoundsPlayed: match.roundHistory.length,
    startedAt: match.startedAt,
    finishedAt: match.finishedAt,
  };
}
