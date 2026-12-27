export const ATTRIBUTES = [
  { key: 'matches', label: 'Matches', category: 'Experience' },
  { key: 'runs', label: 'Runs', category: 'Batting' },
  { key: 'highestScore', label: 'High Score', category: 'Batting' },
  { key: 'batAvg', label: 'Bat Avg', category: 'Batting' },
  { key: 'centuries', label: '100s', category: 'Batting' },
  { key: 'halfCenturies', label: '50s', category: 'Batting' },
  { key: 'fours', label: 'Fours', category: 'Batting' },
  { key: 'sixes', label: 'Sixes', category: 'Batting' },
  { key: 'wickets', label: 'Wickets', category: 'Bowling' },
  { key: 'bestBowling', label: 'Best Bowling', category: 'Bowling' },
  { key: 'economy', label: 'Economy ↓', category: 'Bowling', lowerWins: true },
  { key: 'fiveWickets', label: '5W Hauls', category: 'Bowling' },
  { key: 'catches', label: 'Catches', category: 'Fielding' },
  { key: 'stumpings', label: 'Stumpings', category: 'Fielding' },
];

export const ATTRIBUTE_LABELS = Object.fromEntries(ATTRIBUTES.map((a) => [a.key, a.label.replace(' ↓', '')]));

export const COUNTRY_COLORS = {
  India: 'linear-gradient(135deg, #1d4ed8, #0f172a)',
  Australia: 'linear-gradient(135deg, #ca8a04, #14532d)',
  England: 'linear-gradient(135deg, #1e3a8a, #991b1b)',
  'South Africa': 'linear-gradient(135deg, #15803d, #ca8a04)',
  'New Zealand': 'linear-gradient(135deg, #1e293b, #020617)',
  'Sri Lanka': 'linear-gradient(135deg, #1e40af, #b45309)',
  Pakistan: 'linear-gradient(135deg, #166534, #052e16)',
  'West Indies': 'linear-gradient(135deg, #7f1d1d, #450a0a)',
  Bangladesh: 'linear-gradient(135deg, #15803d, #991b1b)',
  Afghanistan: 'linear-gradient(135deg, #0369a1, #991b1b)',
  Zimbabwe: 'linear-gradient(135deg, #b91c1c, #ca8a04)',
  Ireland: 'linear-gradient(135deg, #16a34a, #065f46)',
};

export const COUNTRY_CODES = {
  India: 'IND',
  Australia: 'AUS',
  England: 'ENG',
  'South Africa': 'SA',
  'New Zealand': 'NZ',
  'Sri Lanka': 'SL',
  Pakistan: 'PAK',
  'West Indies': 'WI',
  Bangladesh: 'BAN',
  Afghanistan: 'AFG',
  Zimbabwe: 'ZIM',
  Ireland: 'IRE',
};

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatStatValue(val, key = null) {
  if (val === null || val === undefined) return 'N/A';
  if (key === 'bestBowling' || typeof val === 'string') return String(val);
  if (key === 'economy' || key === 'batAvg') return Number(val).toFixed(2);
  return Number(val).toLocaleString();
}
