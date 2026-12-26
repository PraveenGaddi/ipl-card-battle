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

export const ATTRIBUTE_LABELS = Object.fromEntries(ATTRIBUTES.map((a) => [a.key, a.label]));

export const TEAM_COLORS = {
  RCB: 'linear-gradient(135deg, #b91c1c, #111827)',
  MI: 'linear-gradient(135deg, #1d4ed8, #0f172a)',
  CSK: 'linear-gradient(135deg, #d97706, #92400e)',
  KKR: 'linear-gradient(135deg, #6d28d9, #1e1b4b)',
  RR: 'linear-gradient(135deg, #db2777, #1e3a8a)',
  SRH: 'linear-gradient(135deg, #ea580c, #1f2937)',
  DC: 'linear-gradient(135deg, #2563eb, #b91c1c)',
  PBKS: 'linear-gradient(135deg, #dc2626, #7f1d1d)',
  GT: 'linear-gradient(135deg, #0f766e, #0f172a)',
  LSG: 'linear-gradient(135deg, #0284c7, #0f172a)',
};

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatStatValue(val) {
  if (val === null || val === undefined) return 'N/A';
  return Number(val).toLocaleString();
}
