import { loadMasterCards, shuffleCards } from './deck.js';

const RANK_CATEGORIES = [
  { key: 'runs', label: 'ODI Runs' },
  { key: 'wickets', label: 'ODI Wickets' },
  { key: 'sixes', label: 'ODI Sixes' },
  { key: 'matches', label: 'ODI Matches' },
  { key: 'catches', label: 'ODI Catches' },
];

export function evaluateBlindRanking(slots, trueOrderIds) {
  let score = 0;
  let exactMatches = 0;
  const breakdown = slots.map((card, slotIdx) => {
    const trueIdx = trueOrderIds.indexOf(card.id);
    const diff = Math.abs(slotIdx - trueIdx);
    const pts = Math.max(0, 10 - diff * 2);
    if (diff === 0) exactMatches += 1;
    score += pts;
    return {
      slotRank: slotIdx + 1,
      trueRank: trueIdx + 1,
      cardId: card.id,
      cardName: card.name,
      pts,
    };
  });
  return { score, exactMatches, breakdown };
}

export function createBlindRankState(players, masterCards = loadMasterCards(), rng = Math.random) {
  const category = RANK_CATEGORIES[Math.floor(rng() * RANK_CATEGORIES.length)];
  const eligible = masterCards.filter((c) => typeof c.stats?.[category.key] === 'number');
  const sequence = shuffleCards(eligible, rng).slice(0, 10);

  const trueOrder = [...sequence].sort((a, b) => {
    const va = a.stats[category.key] ?? 0;
    const vb = b.stats[category.key] ?? 0;
    return vb - va;
  });

  const playerMap = new Map();
  players.forEach((p, idx) => {
    playerMap.set(p.id, {
      id: p.id,
      name: p.name,
      seatIndex: idx,
      slots: Array(10).fill(null),
      step: 0,
      completed: false,
      score: 0,
      exactMatches: 0,
      breakdown: [],
    });
  });

  return {
    mode: 'blind_rank',
    category,
    sequence,
    trueOrder,
    status: 'playing', // 'playing' | 'finished'
    players: playerMap,
    winnerId: null,
    aiVerdict: null,
  };
}

export function submitBlindRankSlot(br, playerId, slotIndex) {
  if (br.status !== 'playing') {
    return { ok: false, error: 'Blind Ranking match has already finished' };
  }
  const player = br.players.get(playerId);
  if (!player) return { ok: false, error: 'Player not found' };
  if (player.completed || player.step >= 10) {
    return { ok: false, error: 'You have already locked all 10 ranks' };
  }
  const idx = Number(slotIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx > 9) {
    return { ok: false, error: 'Select a valid rank slot from 1 to 10' };
  }
  if (player.slots[idx] !== null) {
    return { ok: false, error: `Rank #${idx + 1} is already locked` };
  }

  player.slots[idx] = br.sequence[player.step];
  player.step += 1;
  if (player.step >= 10) {
    player.completed = true;
  }

  const allCompleted = Array.from(br.players.values()).every((p) => p.completed);
  if (allCompleted) {
    const trueOrderIds = br.trueOrder.map((c) => c.id);
    for (const p of br.players.values()) {
      const ev = evaluateBlindRanking(p.slots, trueOrderIds);
      p.score = ev.score;
      p.exactMatches = ev.exactMatches;
      p.breakdown = ev.breakdown;
    }
    const ranked = Array.from(br.players.values()).sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.exactMatches !== a.exactMatches) return b.exactMatches - a.exactMatches;
      return a.seatIndex - b.seatIndex;
    });
    br.winnerId = ranked[0]?.id || null;
    br.status = 'finished';
    br.aiVerdict = `AI Judge evaluated all 10 ${br.category.label} rankings! ${ranked[0]?.name} wins with ${ranked[0]?.score}/100 accuracy pts (${ranked[0]?.exactMatches} exact hits). Top #1 card was ${br.trueOrder[0]?.name} (${(br.trueOrder[0]?.stats?.[br.category.key] ?? 0).toLocaleString()}).`;
  }

  return { ok: true, finished: br.status === 'finished' };
}

export function serializeBlindRankForPlayer(br, viewerId) {
  const isFinished = br.status === 'finished';
  const viewer = br.players.get(viewerId);
  const currentCard = viewer && !viewer.completed ? br.sequence[viewer.step] : null;

  const players = Array.from(br.players.values())
    .sort((a, b) => a.seatIndex - b.seatIndex)
    .map((p) => ({
      id: p.id,
      name: p.name,
      seatIndex: p.seatIndex,
      step: p.step,
      completed: p.completed,
      score: isFinished ? p.score : null,
      exactMatches: isFinished ? p.exactMatches : null,
      slots: p.id === viewerId || isFinished ? p.slots : [],
      breakdown: isFinished ? p.breakdown : [],
    }));

  return {
    mode: 'blind_rank',
    category: br.category,
    status: br.status,
    currentCard,
    currentStep: viewer ? viewer.step : 0,
    players,
    trueOrder: isFinished ? br.trueOrder : [],
    winnerId: br.winnerId,
    aiVerdict: br.aiVerdict,
  };
}
