import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';

const CONSENT_KEY = 'ccb_cookie_consent';

export function CookieBanner() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return Boolean(localStorage.getItem(CONSENT_KEY));
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  function handleAccept() {
    try {
      localStorage.setItem(CONSENT_KEY, 'accepted');
    } catch {
      // Ignore storage quota errors
    }
    setDismissed(true);
  }

  return (
    <div className="cookie-toast" role="dialog" aria-label="Cookie and Privacy Notice">
      <div className="cookie-toast-head">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.78rem', color: 'var(--accent-gold)' }}>
          <ShieldCheck size={14} /> COOKIE &amp; PRIVACY
        </span>
        <button
          type="button"
          className="cookie-close-btn"
          aria-label="Close privacy notice"
          onClick={handleAccept}
        >
          <X size={14} />
        </button>
      </div>
      <p style={{ margin: '6px 0 10px', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
        We use essential browser storage only for your guest session, audio preferences, and solo streaks—no tracking
        ads or personal data.{' '}
        <Link to="/privacy" style={{ color: 'var(--accent-blue)', textDecoration: 'underline' }}>
          Privacy Policy
        </Link>
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn btn-primary" style={{ flex: 1, padding: '6px 12px', fontSize: '0.78rem' }} onClick={handleAccept}>
          Accept &amp; Continue
        </button>
      </div>
    </div>
  );
}
