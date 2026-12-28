import { Link } from 'react-router-dom';
import { Code2, Shield, Sparkles } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="container" style={{ maxWidth: 820, margin: '28px auto 48px' }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="dev-note-header">
          <img
            src="https://github.com/PraveenGaddi.png"
            alt="Praveen Gaddi"
            className="dev-note-avatar"
          />
          <div>
            <span className="badge badge-gold">
              <Code2 size={13} /> Creator &amp; Developer
            </span>
            <h1 className="font-display" style={{ margin: '4px 0 2px', fontSize: '1.7rem' }}>
              Praveen Gaddi (@PraveenGaddi)
            </h1>
          </div>
        </div>

        <div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: 1.7 }}>
            Cricket Card Battle started with a simple idea: bring back the nostalgia of classic cricket trump-card
            battles and combine it with real-time multiplayer, tactical Counter-Challenges, Card Swaps, and fun solo AI
            mini-games.
          </p>
        </div>

        <div className="steps-3-grid">
          <div className="mini-feature">
            <Sparkles size={20} color="#f59e0b" />
            <h3 style={{ margin: '8px 0 4px' }}>100% Free Fan Project</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>
              No pay-to-win packs, no real-money stakes, and no login barriers—just jump in with a guest name and play.
            </p>
          </div>
          <div className="mini-feature">
            <Shield size={20} color="#10b981" />
            <h3 style={{ margin: '8px 0 4px' }}>Fair Server Logic</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>
              Every shuffle, card comparison, tie pot, and 60s reconnect window runs authoritatively on the Node.js
              backend.
            </p>
          </div>
        </div>

        <div className="alert alert-info">
          <strong>Important Notice:</strong> This website is an independent fan-made cricket simulation created solely
          for fun and strategy gameplay. It is not affiliated with the BCCI, ICC, IPL, or any official cricket
          organization.
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Enter Battle Hub
          </Link>
          <Link to="/privacy" className="btn btn-secondary">
            Read Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
