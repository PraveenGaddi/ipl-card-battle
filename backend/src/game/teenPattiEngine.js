import { loadMasterCards, shuffleCards } from './deck.js';

const MAX_ROUNDS = 5;

function isBatterRole(role = '') {
  return role === 'Batter' || role === 'Wicketkeeper-Batter' || role === 'Wicketkeeper';
}

export function computeCardPower(card) {
  const runs = typeof card?.stats?.runs === 'number' ? card.stats.runs : 0;
  const wickets = typeof card?.stats?.wickets === 'number' ? card.stats.wickets : 0;
  return runs + wickets * 25;
}

/**
 * Checks the core Cricket Teen Patti Show rule:
 * 1 Batter (or WK-Batter) + 1 All-rounder + 1 Bowler, ALL from the SAME Country/Team.
 */
export function isValidShowTrio(cards = []) {
  if (cards.length !== 3) return false;
  const sameCountry = cards[0].country === cards[1].country && cards[1].country === cards[2].country;
  if (!sameCountry) return false;
  const hasBatter = cards.some((c) => isBatterRole(c.role));
  const hasAllRounder = cards.some((c) => c.role === 'All-rounder');
  const hasBowler = cards.some((c) => c.role === 'Bowler');
  return hasBatter && hasAllRounder && hasBowler;
}

/**
 * Ranks remaining players to determine the 2nd Winner (+50 pts) vs Losers (0 pts).
 * Prioritizes: same-country pairs/trios + distinct roles + total career power.
 */
export function scoreHandForRunnerUp(cards = []) {
  if (cards.length === 0) return 0;
  const power = cards.reduce((sum, c) => sum + computeCardPower(c), 0);
  const countryCounts = {};
  const roles = new Set();
  for (const c of cards) {
    countryCounts[c.country] = (countryCounts[c.country] || 0) + 1;
    roles.add(isBatterRole(c.role) ? 'Batter' : c.role);
  }
  const maxSameCountry = Math.max(...Object.values(countryCounts));
  const validBonus = isValidShowTrio(cards) ? 10_000_000 : 0;
  return validBonus + maxSameCountry * 1_000_000 + roles.size * 100_000 + power;
}

function dealRound(tp, masterCards, rng) {
  const deck = shuffleCards(masterCards, rng);
  let idx = 0;

  for (const p of tp.players.values()) {
    p.cards = deck.slice(idx, idx + 3);
    idx += 3;
    p.drawnCard = null;
    p.lastAction = 'Ready';
  }

  tp.drawPile = deck.slice(idx, deck.length - 1);
  tp.discardPile = [deck[deck.length - 1]];
  tp.pendingShow = null;
  tp.status = 'playing';
  tp.lastRoundResult = null;
  const ordered = Array.from(tp.players.values()).sort((a, b) => a.seatIndex - b.seatIndex);
  tp.currentTurnPlayerId = ordered[(tp.roundNumber - 1) % ordered.length]?.id || ordered[0]?.id || null;
}

export function createTeenPattiState(players, masterCards = loadMasterCards(), rng = Math.random) {
  const playerMap = new Map();
  players.forEach((p, idx) => {
    playerMap.set(p.id, {
      id: p.id,
      name: p.name,
      seatIndex: idx,
      points: 0,
      cards: [],
      drawnCard: null,
      lastAction: null,
    });
  });

  const tp = {
    mode: 'teen_patti',
    roundNumber: 1,
    maxRounds: MAX_ROUNDS,
    status: 'playing', // 'playing' | 'show_pending' | 'round_finished' | 'match_finished'
    drawPile: [],
    discardPile: [],
    pendingShow: null, // { callerId, callerName, cards, isRuleValid }
    currentTurnPlayerId: null,
    players: playerMap,
    lastRoundResult: null,
    roundHistory: [],
    winnerId: null,
  };

  dealRound(tp, masterCards, rng);
  return tp;
}

function advanceTurn(tp, fromId) {
  const ordered = Array.from(tp.players.values()).sort((a, b) => a.seatIndex - b.seatIndex);
  const idx = ordered.findIndex((p) => p.id === fromId);
  const next = ordered[(idx + 1) % ordered.length];
  if (next) tp.currentTurnPlayerId = next.id;
}

function ensureDrawPile(tp, rng) {
  if (tp.drawPile.length > 0) return;
  if (tp.discardPile.length <= 1) return;
  const topDiscard = tp.discardPile.pop();
  tp.drawPile = shuffleCards(tp.discardPile, rng);
  tp.discardPile = [topDiscard];
}

export function applyTeenPattiAction(
  tp,
  playerId,
  action,
  payload = {},
  masterCards = loadMasterCards(),
  rng = Math.random
) {
  const player = tp.players.get(playerId);
  if (!player) return { ok: false, error: 'Player not found' };

  if (action === 'next_round') {
    if (tp.status !== 'round_finished') {
      return { ok: false, error: 'Current round is not finished yet' };
    }
    tp.roundNumber += 1;
    dealRound(tp, masterCards, rng);
    return { ok: true };
  }

  // Handle Show Approval / Rejection by other players
  if (action === 'approve_show' || action === 'reject_show') {
    if (tp.status !== 'show_pending' || !tp.pendingShow) {
      return { ok: false, error: 'No pending Show to review' };
    }
    if (playerId === tp.pendingShow.callerId) {
      return { ok: false, error: 'Other players must approve or reject your Show' };
    }

    const caller = tp.players.get(tp.pendingShow.callerId);
    if (action === 'reject_show') {
      caller.points -= 50;
      caller.lastAction = 'Show Rejected (-50 pts)';
      tp.pendingShow = null;
      tp.status = 'playing';
      advanceTurn(tp, caller.id);
      return { ok: true, rejectedBy: player.name };
    }

    // Approved -> Successful Show! Winner +100, 2nd Winner +50, Losers 0
    caller.points += 100;
    const others = Array.from(tp.players.values())
      .filter((p) => p.id !== caller.id)
      .map((p) => ({ player: p, score: scoreHandForRunnerUp(p.cards) }))
      .sort((a, b) => b.score - a.score);

    const runnerUp = others[0]?.player || null;
    if (runnerUp) {
      runnerUp.points += 50;
    }

    const roundSummary = {
      roundNumber: tp.roundNumber,
      winnerId: caller.id,
      winnerName: caller.name,
      winnerCards: caller.cards,
      approvedBy: player.name,
      runnerUpId: runnerUp?.id || null,
      runnerUpName: runnerUp?.name || null,
    };

    tp.lastRoundResult = roundSummary;
    tp.roundHistory.push(roundSummary);
    tp.pendingShow = null;

    if (tp.roundNumber >= tp.maxRounds) {
      tp.status = 'match_finished';
      const ranked = Array.from(tp.players.values()).sort((a, b) => b.points - a.points);
      tp.winnerId = ranked[0]?.id || caller.id;
    } else {
      tp.status = 'round_finished';
    }
    return { ok: true, approvedBy: player.name };
  }

  if (tp.status !== 'playing') {
    return { ok: false, error: 'Round is not currently in play' };
  }

  if (tp.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'It is not your turn' };
  }

  if (action === 'draw_deck') {
    if (player.drawnCard) return { ok: false, error: 'You already drew a card; discard one first' };
    ensureDrawPile(tp, rng);
    const drawn = tp.drawPile.pop();
    if (!drawn) return { ok: false, error: 'No cards left in deck' };
    player.drawnCard = drawn;
    player.lastAction = 'Drew from Deck';
    return { ok: true };
  }

  if (action === 'draw_discard') {
    if (player.drawnCard) return { ok: false, error: 'You already drew a card; discard one first' };
    const drawn = tp.discardPile.pop();
    if (!drawn) return { ok: false, error: 'Discard pile is empty' };
    player.drawnCard = drawn;
    player.lastAction = 'Picked Discard';
    return { ok: true };
  }

  if (action === 'discard') {
    if (!player.drawnCard) return { ok: false, error: 'Draw a card first before discarding' };
    const idx = Number(payload?.cardIndex);
    // cardIndex 3 means discard the newly drawnCard; 0..2 swaps drawnCard into hand[idx]
    if (idx === 3) {
      tp.discardPile.push(player.drawnCard);
      player.drawnCard = null;
    } else if (idx >= 0 && idx <= 2) {
      const removed = player.cards[idx];
      player.cards[idx] = player.drawnCard;
      player.drawnCard = null;
      tp.discardPile.push(removed);
    } else {
      return { ok: false, error: 'Invalid card index to discard' };
    }
    player.lastAction = 'Discarded';
    advanceTurn(tp, playerId);
    return { ok: true };
  }

  if (action === 'show') {
    if (player.drawnCard) return { ok: false, error: 'Discard your 4th card before hitting Show' };
    tp.status = 'show_pending';
    tp.pendingShow = {
      callerId: player.id,
      callerName: player.name,
      cards: player.cards,
      isRuleValid: isValidShowTrio(player.cards),
    };
    player.lastAction = 'Called SHOW!';
    return { ok: true };
  }

  return { ok: false, error: 'Invalid Teen Patti action' };
}

export function serializeTeenPattiForPlayer(tp, viewerId) {
  const showAll = tp.status === 'round_finished' || tp.status === 'match_finished';
  const players = Array.from(tp.players.values())
    .sort((a, b) => a.seatIndex - b.seatIndex)
    .map((p) => {
      const isMe = p.id === viewerId;
      const isPendingCaller = tp.pendingShow?.callerId === p.id;
      const canSee = showAll || isMe || isPendingCaller;
      return {
        id: p.id,
        name: p.name,
        seatIndex: p.seatIndex,
        points: p.points,
        lastAction: p.lastAction,
        cards: canSee ? p.cards : [],
        drawnCard: isMe ? p.drawnCard : null,
        isValidShow: isMe || isPendingCaller || showAll ? isValidShowTrio(p.cards) : false,
      };
    });

  return {
    mode: 'teen_patti',
    roundNumber: tp.roundNumber,
    maxRounds: tp.maxRounds,
    status: tp.status,
    drawPileCount: tp.drawPile.length,
    topDiscard: tp.discardPile[tp.discardPile.length - 1] || null,
    pendingShow: tp.pendingShow,
    currentTurnPlayerId: tp.currentTurnPlayerId,
    players,
    lastRoundResult: tp.lastRoundResult,
    roundHistory: tp.roundHistory,
    winnerId: tp.winnerId,
  };
}
