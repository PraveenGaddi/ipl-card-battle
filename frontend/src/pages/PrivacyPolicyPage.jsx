import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export function PrivacyPolicyPage() {
  return (
    <div className="container" style={{ maxWidth: 820, margin: '28px auto 48px' }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <span className="badge badge-green">
            <ShieldCheck size={13} /> Privacy Policy &amp; Terms
          </span>
          <h1 className="font-display" style={{ margin: '8px 0 6px' }}>
            Privacy Policy &amp; Legal Disclaimer
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
            Effective: 2026 • Cricket Card Battle (Fan-Made Simulation)
          </p>
        </div>

        <section>
          <h2>1. No Account or Personal Data Required</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Cricket Card Battle does <strong>not</strong> require registration, email addresses, phone numbers,
            passwords, or payment details. Players enter only a temporary guest display name to join or host rooms.
          </p>
        </section>

        <section>
          <h2>2. Temporary Server Memory &amp; Browser Storage</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Active room codes, guest session tokens, match states, and in-room chat messages are stored temporarily in
            server memory and automatically expire when rooms close or the server restarts. Your audio volume/mute
            preferences and solo mini-game high scores are saved locally in your own browser&apos;s{' '}
            <code>localStorage</code>.
          </p>
        </section>

        <section>
          <h2>3. 100% Free-to-Play Simulation (Zero Real Money)</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            All game modes—including Cricket Cards Battle, Cricket Teen Patti, Blind 1–10 Ranking, and Solo vs AI Bots—are
            purely free entertainment simulations. Virtual points have <strong>zero monetary value</strong> and cannot be
            bought, sold, traded, or redeemed for cash or prizes. This platform does not promote or facilitate gambling.
          </p>
        </section>

        <section>
          <h2>4. No Official Affiliation</h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            Cricket Card Battle is an independent fan project and is <strong>not affiliated with, sponsored by, or
            endorsed by</strong> the BCCI, ICC, IPL, or any cricket board, franchise, or player. All card illustrations
            are original, and player statistics are based on publicly available ODI career records for educational and
            entertainment purposes.
          </p>
        </section>

        <div>
          <Link to="/" className="btn btn-primary">
            Back to Battle Hub
          </Link>
        </div>
      </div>
    </div>
  );
}
