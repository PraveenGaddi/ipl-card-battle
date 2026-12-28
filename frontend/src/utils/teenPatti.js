export function shuffleCards(cards) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function isBatterRole(role = '') {
  return role === 'Batter' || role === 'Wicketkeeper-Batter' || role === 'Wicketkeeper';
}

export function computeCardPower(card) {
  const runs = typeof card?.stats?.runs === 'number' ? card.stats.runs : 0;
  const wickets = typeof card?.stats?.wickets === 'number' ? card.stats.wickets : 0;
  return runs + wickets * 25;
}

/**
 * 1 Batter (or WK-Batter) + 1 All-rounder + 1 Bowler, ALL from the same Country/Team.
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
