import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMasterCards } from '../src/game/deck.js';
import { RARITY_DISTRIBUTION, VALID_ATTRIBUTE_KEYS } from '../src/game/constants.js';

test('International master dataset has exactly 200 unique cards and valid schema', () => {
  const cards = loadMasterCards();
  assert.equal(cards.length, 200);

  const ids = new Set();
  const names = new Set();
  const rarityCounts = { Common: 0, Rare: 0, Epic: 0, Legendary: 0 };

  for (const card of cards) {
    assert.ok(card.id, 'Card must have id');
    assert.ok(!ids.has(card.id), `Duplicate card id: ${card.id}`);
    ids.add(card.id);

    assert.ok(card.name, 'Card must have name');
    assert.ok(!names.has(card.name), `Duplicate player name: ${card.name}`);
    names.add(card.name);

    assert.ok(card.country);
    assert.ok(card.role);
    assert.ok(card.specialCard);
    assert.ok(card.statsCutoff.includes('ODI'));
    assert.ok(Object.hasOwn(rarityCounts, card.rarity), `Invalid rarity: ${card.rarity}`);
    rarityCounts[card.rarity] += 1;

    for (const key of VALID_ATTRIBUTE_KEYS) {
      assert.ok(Object.hasOwn(card.stats, key), `Missing stat ${key} on ${card.id}`);
      const val = card.stats[key];
      if (key === 'bestBowling') {
        assert.ok(val === null || /^\d+\/\d+$/.test(val), `Invalid bestBowling on ${card.id}: ${val}`);
      } else {
        assert.ok(val === null || (typeof val === 'number' && val >= 0), `Invalid stat value for ${key} on ${card.id}`);
      }
    }
  }

  assert.deepEqual(rarityCounts, RARITY_DISTRIBUTION);

  const dhoni = cards.find((c) => c.name === 'MS Dhoni');
  const bumrah = cards.find((c) => c.name === 'Jasprit Bumrah');
  assert.equal(dhoni?.rarity, 'Legendary');
  assert.equal(bumrah?.rarity, 'Legendary');
});
