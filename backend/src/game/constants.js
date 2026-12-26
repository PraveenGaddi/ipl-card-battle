export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const CARDS_PER_PLAYER = 10;
export const TURN_DURATION_MS = 60_000;
export const RECONNECT_WINDOW_MS = 60_000;
export const WAITING_ROOM_TTL_MS = 30 * 60_000;
export const FINISHED_ROOM_TTL_MS = 15 * 60_000;

export const MAX_ROUNDS_BY_PLAYER_COUNT = {
  3: 60,
  4: 70,
  5: 75,
};

export const RARITY_RANK = {
  Common: 1,
  Rare: 2,
  Epic: 3,
  Legendary: 4,
};

export const ATTRIBUTES = [
  { key: 'runs', label: 'Runs', category: 'Batting' },
  { key: 'sixes', label: 'Sixes', category: 'Batting' },
  { key: 'fours', label: 'Fours', category: 'Batting' },
  { key: 'centuries', label: '100s', category: 'Batting' },
  { key: 'halfCenturies', label: '50s', category: 'Batting' },
  { key: 'highestScore', label: 'High Score', category: 'Batting' },
  { key: 'wickets', label: 'Wickets', category: 'Bowling' },
  { key: 'maidens', label: 'Maidens', category: 'Bowling' },
  { key: 'catches', label: 'Catches', category: 'Fielding' },
  { key: 'runOuts', label: 'Run-Outs', category: 'Fielding' },
  { key: 'matches', label: 'Matches', category: 'Experience' },
];

export const VALID_ATTRIBUTE_KEYS = new Set(ATTRIBUTES.map((a) => a.key));

export const RARITY_DISTRIBUTION = {
  Common: 80,
  Rare: 60,
  Epic: 40,
  Legendary: 20,
};
