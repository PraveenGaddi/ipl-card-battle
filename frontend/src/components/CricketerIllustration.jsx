// Original copyright-free illustrated cricketer portrait generator (no BCCI/sponsor logos)

const JERSEY_PALETTES = {
  India: { primary: '#1d4ed8', secondary: '#f59e0b', collar: '#fb923c', cap: '#2563eb' },
  Australia: { primary: '#eab308', secondary: '#15803d', collar: '#166534', cap: '#15803d' },
  England: { primary: '#1e3a8a', secondary: '#ef4444', collar: '#dc2626', cap: '#1e40af' },
  'South Africa': { primary: '#15803d', secondary: '#facc15', collar: '#ca8a04', cap: '#166534' },
  'New Zealand': { primary: '#1e293b', secondary: '#e2e8f0', collar: '#475569', cap: '#0f172a' },
  'Sri Lanka': { primary: '#1e40af', secondary: '#f59e0b', collar: '#d97706', cap: '#1d4ed8' },
  Pakistan: { primary: '#166534', secondary: '#a3e635', collar: '#4ade80', cap: '#14532d' },
  'West Indies': { primary: '#7f1d1d', secondary: '#fbbf24', collar: '#f59e0b', cap: '#991b1b' },
  Bangladesh: { primary: '#15803d', secondary: '#dc2626', collar: '#ef4444', cap: '#166534' },
  Afghanistan: { primary: '#0284c7', secondary: '#dc2626', collar: '#ef4444', cap: '#0369a1' },
  Zimbabwe: { primary: '#b91c1c', secondary: '#facc15', collar: '#eab308', cap: '#991b1b' },
  Ireland: { primary: '#16a34a', secondary: '#f8fafc', collar: '#22c55e', cap: '#15803d' },
};

const SKIN_TONES = ['#f3c6a5', '#e2ad84', '#c98a5b', '#9e623c', '#744226'];
const HAIR_COLORS = ['#111827', '#1f2937', '#3f2a1d', '#5c3a21'];

function hashName(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function CountryFlagBadge({ country }) {
  const colors = {
    India: ['#ff9933', '#ffffff', '#138808'],
    Australia: ['#012169', '#ffffff', '#e4002b'],
    England: ['#ffffff', '#cf142b', '#ffffff'],
    'South Africa': ['#007749', '#ffb81c', '#e03c31'],
    'New Zealand': ['#012169', '#c8102e', '#ffffff'],
    'Sri Lanka': ['#8d153a', '#ffbe29', '#00534e'],
    Pakistan: ['#ffffff', '#01411c', '#01411c'],
    'West Indies': ['#7b0041', '#facc15', '#7b0041'],
    Bangladesh: ['#006a4e', '#f42a41', '#006a4e'],
    Afghanistan: ['#000000', '#bf0000', '#009900'],
    Zimbabwe: ['#006400', '#ffd200', '#d40000'],
    Ireland: ['#169b62', '#ffffff', '#ff883e'],
  }[country] || ['#334155', '#94a3b8', '#334155'];

  return (
    <span
      style={{
        display: 'inline-flex',
        width: 20,
        height: 13,
        borderRadius: 2,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.4)',
        verticalAlign: 'middle',
      }}
      title={country}
    >
      <span style={{ flex: 1, background: colors[0] }} />
      <span style={{ flex: 1, background: colors[1] }} />
      <span style={{ flex: 1, background: colors[2] }} />
    </span>
  );
}

export function CricketerIllustration({ name, country, role, size = 'hero' }) {
  const h = hashName(name);
  const jersey = JERSEY_PALETTES[country] || JERSEY_PALETTES.India;
  const skin = SKIN_TONES[h % SKIN_TONES.length];
  const hair = HAIR_COLORS[(h >> 3) % HAIR_COLORS.length];
  const hasBeard = h % 3 !== 0;
  const hasCap = role === 'Bowler' ? h % 4 === 0 : h % 2 === 0;
  const isBatter = role === 'Batter' || role === 'Wicketkeeper' || role === 'All-rounder';

  const cls = size === 'sm' ? 'cricketer-illus-sm' : 'cricketer-illus-hero';
  const nameParts = (name || '').trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ');
  const countryLabel = (country || 'INTL').toUpperCase().slice(0, 11);

  return (
    <svg viewBox="0 0 220 185" className={cls} aria-hidden="true">
      <defs>
        <radialGradient id={`glow-${h}`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={jersey.secondary} stopOpacity="0.55" />
          <stop offset="100%" stopColor={jersey.primary} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Stadium floodlight bokeh */}
      {size === 'hero' && (
        <g opacity="0.28">
          <circle cx="28" cy="24" r="14" fill="#ffffff" />
          <circle cx="192" cy="22" r="16" fill="#ffffff" />
          <circle cx="48" cy="52" r="7" fill={jersey.secondary} />
          <circle cx="174" cy="48" r="8" fill={jersey.secondary} />
        </g>
      )}

      {/* Stadium halo */}
      <circle cx="110" cy="78" r="72" fill={`url(#glow-${h})`} />

      {/* Stylized handwritten brush-script name on sides (matching trading card style) */}
      {size === 'hero' && (
        <g opacity="0.82">
          <text
            x="16"
            y="88"
            fill="#f8fafc"
            fontSize="12"
            fontWeight="800"
            fontStyle="italic"
            fontFamily="Georgia, serif"
            transform="rotate(-8 16 88)"
          >
            {firstName}
          </text>
          {lastName && (
            <text
              x="156"
              y="70"
              fill="#f8fafc"
              fontSize="12"
              fontWeight="800"
              fontStyle="italic"
              fontFamily="Georgia, serif"
              transform="rotate(-8 156 70)"
            >
              {lastName.length > 10 ? `${lastName.slice(0, 9)}.` : lastName}
            </text>
          )}
        </g>
      )}

      {/* Plain wooden cricket bat behind shoulder for batters/all-rounders (zero brand logos) */}
      {isBatter && (
        <g transform="translate(152, 22) rotate(14)">
          <rect x="6" y="0" width="6" height="32" rx="3" fill="#e2e8f0" />
          <rect x="0" y="30" width="18" height="82" rx="4" fill="#e6c38d" stroke="#b48a4e" strokeWidth="1.5" />
          <line x1="9" y1="32" x2="9" y2="108" stroke="#c89d60" strokeWidth="1.5" />
        </g>
      )}

      {/* Cricket ball in hand for bowlers */}
      {role === 'Bowler' && (
        <g transform="translate(156, 76)">
          <circle cx="14" cy="14" r="13" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
          <path d="M5 10 Q14 14 23 18" stroke="#fecaca" strokeWidth="1.8" strokeDasharray="2 2" fill="none" />
        </g>
      )}

      {/* Shoulders & Jersey (clean, no BCCI/sponsor logos) */}
      <path
        d="M36 185 C40 132 68 118 110 118 C152 118 180 132 184 185 Z"
        fill={jersey.primary}
      />
      {/* Shoulder accent stripes */}
      <path d="M52 134 L76 121 L84 128 L58 142 Z" fill={jersey.secondary} opacity="0.9" />
      <path d="M168 134 L144 121 L136 128 L162 142 Z" fill={jersey.secondary} opacity="0.9" />
      {/* Collar */}
      <path d="M88 118 L110 136 L132 118 Z" fill={jersey.collar} />
      {/* Clean Country Name across chest */}
      <text
        x="110"
        y="164"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="13"
        fontWeight="900"
        letterSpacing="1.2"
        opacity="0.92"
      >
        {countryLabel}
      </text>

      {/* Neck */}
      <rect x="96" y="96" width="28" height="28" rx="10" fill={skin} />

      {/* Head */}
      <ellipse cx="110" cy="70" rx="30" ry="35" fill={skin} />

      {/* Ears */}
      <ellipse cx="79" cy="72" rx="5" ry="9" fill={skin} />
      <ellipse cx="141" cy="72" rx="5" ry="9" fill={skin} />

      {/* Eyes & Brows */}
      <line x1="92" y1="60" x2="104" y2="59" stroke={hair} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="116" y1="59" x2="128" y2="60" stroke={hair} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="98" cy="67" r="3" fill="#0f172a" />
      <circle cx="122" cy="67" r="3" fill="#0f172a" />

      {/* Nose & Confident Expression */}
      <path d="M110 66 L107 79 L113 80" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="2" strokeLinecap="round" />
      <path d="M100 88 Q110 93 120 88" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />

      {/* Beard / Stubble */}
      {hasBeard && (
        <path
          d="M82 74 C82 98 95 108 110 108 C125 108 138 98 138 74 C134 86 124 94 110 94 C96 94 86 86 82 74 Z"
          fill={hair}
          opacity="0.88"
        />
      )}

      {/* Hair or National Cap (zero logos) */}
      {hasCap ? (
        <g>
          <path d="M78 55 C78 28 142 28 142 55 Z" fill={jersey.cap} />
          <path d="M76 54 Q110 46 150 56 Q130 62 76 54 Z" fill={jersey.secondary} opacity="0.92" />
          <circle cx="110" cy="34" r="3.5" fill={jersey.secondary} />
        </g>
      ) : (
        <path
          d="M79 62 C78 30 142 30 141 62 C133 46 87 46 79 62 Z"
          fill={hair}
        />
      )}
    </svg>
  );
}
