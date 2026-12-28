import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer container">
      <div className="footer-grid">
        <div>
          <div className="font-display" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            CRICKET CARD <span style={{ color: 'var(--accent-gold)' }}>BATTLE</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginTop: 8, maxWidth: 340 }}>
            Free-to-play fan-made ODI cricket strategy &amp; trump card simulation. Built for entertainment and cricket
            trivia fun with friends.
          </p>
        </div>

        <div className="footer-cols">
          <div>
            <div className="footer-col-title">Play</div>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/create" className="footer-link">Create Room</Link>
            <Link to="/join" className="footer-link">Join Room</Link>
            <Link to="/special-games" className="footer-link">Special Games</Link>
          </div>
          <div>
            <div className="footer-col-title">Legal &amp; Info</div>
            <Link to="/leaderboard" className="footer-link">Leaderboard</Link>
            <Link to="/about" className="footer-link">About &amp; Creator</Link>
            <Link to="/privacy" className="footer-link">Privacy Policy</Link>
            <Link to="/rules" className="footer-link">How to Play</Link>
          </div>
          <div>
            <div className="footer-col-title">Fair Play</div>
            <span className="footer-link-muted">100% Free-to-Play</span>
            <span className="footer-link-muted">No Real Money</span>
            <span className="footer-link-muted">Fan Simulation</span>
          </div>
        </div>
      </div>

      <div className="footer-legal-bar">
        <div>
          <strong>Disclaimer:</strong> Cricket Card Battle is an independent, non-commercial fan simulation game for
          entertainment only. It does <strong>not</strong> encourage or support real-money gambling or wagering, and is{' '}
          <strong>not affiliated with, endorsed by, or connected to</strong> the BCCI, ICC, IPL, or any official cricket
          board, league, or team.
        </div>
        <div style={{ marginTop: 6, color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} Cricket Card Battle. All rights reserved.
        </div>
      </div>

      <div className="footer-ghost-word font-display" aria-hidden="true">
        CRICKET BATTLE
      </div>
    </footer>
  );
}
