import { useLocation } from 'react-router-dom';

export function CenturySticker({ label = '100* Century!' }) {
  return (
    <div className="sticker-badge sticker-gold" title={label}>
      <svg viewBox="0 0 80 80" className="sticker-svg sticker-bob" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="rgba(245, 158, 11, 0.14)" stroke="rgba(245, 158, 11, 0.55)" strokeWidth="2" />
        {/* Helmeted head */}
        <circle cx="40" cy="24" r="8" fill="#38bdf8" />
        <path d="M32 23 Q40 14 48 23" fill="#1d4ed8" />
        {/* Torso */}
        <rect x="33" y="33" width="14" height="18" rx="5" fill="#2563eb" />
        {/* Raised bat arm */}
        <line x1="46" y1="36" x2="57" y2="20" stroke="#fcd34d" strokeWidth="4" strokeLinecap="round" />
        <rect x="55" y="7" width="6" height="16" rx="2" transform="rotate(20 58 15)" fill="#f59e0b" />
        {/* Legs */}
        <line x1="36" y1="51" x2="33" y2="66" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
        <line x1="44" y1="51" x2="47" y2="66" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
        {/* Sparkles */}
        <circle cx="20" cy="20" r="2.5" fill="#fcd34d" className="sticker-twinkle" />
        <circle cx="62" cy="52" r="2.5" fill="#fcd34d" className="sticker-twinkle" />
      </svg>
      <span className="sticker-caption">{label}</span>
    </div>
  );
}

export function SixerSticker({ label = 'Maximum Six!' }) {
  return (
    <div className="sticker-badge sticker-blue" title={label}>
      <svg viewBox="0 0 80 80" className="sticker-svg" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="rgba(56, 189, 248, 0.14)" stroke="rgba(56, 189, 248, 0.55)" strokeWidth="2" />
        {/* Batter silhouette */}
        <circle cx="28" cy="30" r="6.5" fill="#f59e0b" />
        <rect x="22" y="38" width="12" height="16" rx="4" fill="#0284c7" />
        <line x1="25" y1="54" x2="22" y2="66" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="31" y1="54" x2="35" y2="66" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
        {/* Bat swing */}
        <line x1="33" y1="42" x2="48" y2="28" stroke="#fcd34d" strokeWidth="4.5" strokeLinecap="round" />
        {/* Soaring ball arc */}
        <path d="M44 30 Q56 14 66 20" fill="none" stroke="rgba(252, 211, 77, 0.65)" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="63" cy="19" r="4.5" fill="#ef4444" className="sticker-float-ball" />
      </svg>
      <span className="sticker-caption">{label}</span>
    </div>
  );
}

export function RunnerSticker({ label = 'Quick Single!' }) {
  return (
    <div className="sticker-badge sticker-green" title={label}>
      <svg viewBox="0 0 80 80" className="sticker-svg sticker-sprint" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="rgba(16, 185, 129, 0.14)" stroke="rgba(16, 185, 129, 0.55)" strokeWidth="2" />
        {/* Motion lines */}
        <line x1="12" y1="32" x2="24" y2="32" stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="10" y1="42" x2="22" y2="42" stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" />
        {/* Running player */}
        <circle cx="45" cy="24" r="6.5" fill="#38bdf8" />
        <rect x="38" y="32" width="12" height="16" rx="4" transform="rotate(12 44 40)" fill="#10b981" />
        <line x1="40" y1="48" x2="30" y2="62" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
        <line x1="46" y1="48" x2="57" y2="60" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
        {/* Bat in hand */}
        <line x1="48" y1="38" x2="62" y2="46" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="sticker-caption">{label}</span>
    </div>
  );
}

export function BowlerStrikeSticker({ label = 'Clean Bowled!' }) {
  return (
    <div className="sticker-badge sticker-purple" title={label}>
      <svg viewBox="0 0 80 80" className="sticker-svg" aria-hidden="true">
        <circle cx="40" cy="40" r="36" fill="rgba(168, 85, 247, 0.14)" stroke="rgba(168, 85, 247, 0.55)" strokeWidth="2" />
        {/* Stumps */}
        <line x1="34" y1="30" x2="34" y2="64" stroke="#fcd34d" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="42" y1="30" x2="42" y2="64" stroke="#fcd34d" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="50" y1="31" x2="53" y2="64" stroke="#fcd34d" strokeWidth="3.5" strokeLinecap="round" />
        {/* Flying bails */}
        <line x1="28" y1="22" x2="37" y2="18" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" className="sticker-bob" />
        <line x1="47" y1="18" x2="56" y2="23" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" className="sticker-bob" />
        {/* Fast ball */}
        <circle cx="22" cy="46" r="5" fill="#ef4444" className="sticker-twinkle" />
      </svg>
      <span className="sticker-caption">{label}</span>
    </div>
  );
}

const PLAYER_POOL = {
  rohit: {
    name: 'Rohit Sharma',
    title: 'HITMAN 45',
    bg: 'radial-gradient(circle at 50% 35%, #3b82f6, #1e3a8a)',
    accent: '#60a5fa',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/316500/316584.png',
  },
  virat: {
    name: 'Virat Kohli',
    title: 'KING 18',
    bg: 'radial-gradient(circle at 50% 35%, #ef4444, #7f1d1d)',
    accent: '#fca5a5',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/316600/316605.png',
  },
  msd: {
    name: 'MS Dhoni',
    title: 'THALA 07',
    bg: 'radial-gradient(circle at 50% 35%, #f59e0b, #78350f)',
    accent: '#fcd34d',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/319900/319946.png',
  },
  warner: {
    name: 'David Warner',
    title: 'BULL 31',
    bg: 'radial-gradient(circle at 50% 35%, #f97316, #7c2d12)',
    accent: '#fdba74',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/316500/316589.png',
  },
  bumrah: {
    name: 'Jasprit Bumrah',
    title: 'BOOM 93',
    bg: 'radial-gradient(circle at 50% 35%, #0ea5e9, #0c4a6e)',
    accent: '#7dd3fc',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/319900/319940.png',
  },
  kl: {
    name: 'KL Rahul',
    title: 'KL 01',
    bg: 'radial-gradient(circle at 50% 35%, #a855f7, #4c1d95)',
    accent: '#d8b4fe',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/319900/319942.png',
  },
  rashid: {
    name: 'Rashid Khan',
    title: 'MAGIC 19',
    bg: 'radial-gradient(circle at 50% 35%, #14b8a6, #134e4a)',
    accent: '#5eead4',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/322200/322238.png',
  },
  sky: {
    name: 'Suryakumar Yadav',
    title: 'SKY 360',
    bg: 'radial-gradient(circle at 50% 35%, #2563eb, #172554)',
    accent: '#93c5fd',
    image: 'https://img1.hscicdn.com/image/upload/f_auto,t_ds_square_w_640,q_50/lsci/db/PICTURES/CMS/331100/331163.png',
  },
};

function getPageStickers(pathname, isLoggedIn) {
  if (!isLoggedIn) {
    return [
      { ...PLAYER_POOL.rohit, side: 'left', top: '28%', tilt: '-7deg', delay: '0s' },
      { ...PLAYER_POOL.msd, side: 'right', top: '28%', tilt: '7deg', delay: '0.7s' },
    ];
  }
  if (pathname.startsWith('/create')) {
    return [
      { ...PLAYER_POOL.rohit, side: 'left', top: '26%', tilt: '-6deg', delay: '0s' },
      { ...PLAYER_POOL.msd, side: 'right', top: '26%', tilt: '6deg', delay: '0.6s' },
    ];
  }
  if (pathname.startsWith('/join')) {
    return [
      { ...PLAYER_POOL.virat, side: 'left', top: '26%', tilt: '-6deg', delay: '0s' },
      { ...PLAYER_POOL.warner, side: 'right', top: '26%', tilt: '6deg', delay: '0.6s' },
    ];
  }
  if (pathname.startsWith('/lobby')) {
    return [
      { ...PLAYER_POOL.kl, side: 'left', top: '24%', tilt: '-5deg', delay: '0s' },
      { ...PLAYER_POOL.rashid, side: 'right', top: '24%', tilt: '5deg', delay: '0.7s' },
    ];
  }
  if (pathname.startsWith('/game')) {
    return [
      { ...PLAYER_POOL.bumrah, side: 'left', top: '18%', tilt: '-5deg', delay: '0s' },
      { ...PLAYER_POOL.sky, side: 'right', top: '18%', tilt: '5deg', delay: '0.8s' },
    ];
  }
  if (pathname.startsWith('/results')) {
    return [
      { ...PLAYER_POOL.msd, side: 'left', top: '24%', tilt: '-7deg', delay: '0s' },
      { ...PLAYER_POOL.rohit, side: 'right', top: '24%', tilt: '7deg', delay: '0.6s' },
    ];
  }
  if (pathname.startsWith('/rules')) {
    return [
      { ...PLAYER_POOL.virat, side: 'left', top: '22%', tilt: '-5deg', delay: '0s' },
      { ...PLAYER_POOL.bumrah, side: 'right', top: '22%', tilt: '5deg', delay: '0.7s' },
    ];
  }
  // Home page: 4 dynamic stickers framing the hero & showcase
  return [
    { ...PLAYER_POOL.rohit, side: 'left', top: '18%', tilt: '-6deg', delay: '0s' },
    { ...PLAYER_POOL.msd, side: 'left', top: '58%', tilt: '5deg', delay: '0.9s' },
    { ...PLAYER_POOL.virat, side: 'right', top: '18%', tilt: '6deg', delay: '0.4s' },
    { ...PLAYER_POOL.warner, side: 'right', top: '58%', tilt: '-5deg', delay: '1.2s' },
  ];
}

export function LegendStickersBackdrop({ isLoggedIn = true }) {
  const { pathname } = useLocation();
  const stickers = getPageStickers(pathname, isLoggedIn);

  return (
    <div className="legend-backdrop" aria-hidden="true">
      {stickers.map((s) => (
        <div
          key={`${pathname}-${s.name}`}
          className={`diecut-sticker legend-${s.side}`}
          style={{
            top: s.top,
            animationDelay: s.delay,
            '--sticker-tilt': s.tilt,
          }}
        >
          <div className="diecut-frame" style={{ background: s.bg }}>
            <img src={s.image} alt="" className="diecut-portrait" />
            <div className="diecut-ribbon">{s.title}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
