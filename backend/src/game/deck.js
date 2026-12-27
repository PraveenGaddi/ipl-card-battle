import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARDS_PER_PLAYER } from './constants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, '..', 'data', 'cricket_players.json');

let cachedMasterCards = null;

export function loadMasterCards() {
  if (!cachedMasterCards) {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    cachedMasterCards = JSON.parse(raw);
  }
  return cachedMasterCards;
}

/**
 * Fisher-Yates shuffle returning a shallow copy of the array.
 */
export function shuffleCards(cards, rng = Math.random) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deals exactly `cardsPerPlayer` unique cards to each player.
 */
export function dealDecks(playerIds, masterCards = loadMasterCards(), cardsPerPlayer = CARDS_PER_PLAYER, rng = Math.random) {
  const needed = playerIds.length * cardsPerPlayer;
  if (needed > masterCards.length) {
    throw new Error(`Not enough master cards (${masterCards.length}) for ${playerIds.length} players`);
  }

  const shuffled = shuffleCards(masterCards, rng);
  const decks = new Map();
  const seenIds = new Set();

  playerIds.forEach((playerId, index) => {
    const start = index * cardsPerPlayer;
    const hand = shuffled.slice(start, start + cardsPerPlayer);
    for (const card of hand) {
      if (seenIds.has(card.id)) {
        throw new Error(`Duplicate card dealt: ${card.id}`);
      }
      seenIds.add(card.id);
    }
    decks.set(playerId, hand);
  });

  return {
    decks,
    unusedCount: shuffled.length - needed,
  };
}
