import { useEffect, useState } from 'react';
import { LogIn, ShieldCheck, Users, Layers } from 'lucide-react';
import { getServerUrl } from '../services/api.js';
import { audioService } from '../services/audioService.js';
import { RunnerSticker } from './CricketStickers.jsx';

export function GuestLoginGate({ onLogin, subtitle = 'Enter a guest display name to access Cricket Card Battle.' }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wakingUp, setWakingUp] = useState(false);

  // Pre-warm free Render backend while user types their name
  useEffect(() => {
    fetch(`${getServerUrl()}/health`).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    setError('');
    setBusy(true);
    const slowTimer = setTimeout(() => setWakingUp(true), 2000);
    try {
      audioService.unlockAudio();
      audioService.speak('Welcome to Cricket Card Battle!', { priority: 'normal', dedupeKey: 'welcome_guest_login' });
      await onLogin(trimmed);
    } catch (err) {
      setError(err.message || 'Could not start guest session.');
    } finally {
      clearTimeout(slowTimer);
      setWakingUp(false);
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520, margin: '48px auto' }}>
      <div className="panel" style={{ background: 'linear-gradient(155deg, rgba(22, 33, 58, 0.96), rgba(11, 17, 30, 0.98))' }}>
        <div className="page-hero-banner">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <span className="badge badge-gold">Guest Login Required</span>
              <span className="badge badge-blue">No Password Needed</span>
            </div>
            <h1 className="font-display" style={{ margin: '0 0 6px', fontSize: '2.1rem' }}>
              ENTER THE CRICKET ARENA
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{subtitle}</p>
          </div>
          <RunnerSticker label="Take Guard!" />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
              Guest Display Name
            </label>
            <input
              className="input"
              type="text"
              maxLength={24}
              autoFocus
              placeholder="e.g. ViratFan18"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {wakingUp && (
            <div className="alert alert-info">
              ⏳ <strong>Waking up free server...</strong> Our backend runs on free hosting, so the first login after
              inactivity can take <strong>30–50 seconds</strong>. Please wait!
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            <LogIn size={18} />
            {busy ? (wakingUp ? 'Waking Free Server...' : 'Signing In as Guest...') : 'Login as Guest'}
          </button>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            Note: Runs on a free server—first login after sleep may take ~30 seconds.
          </div>
        </form>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
            textAlign: 'center',
          }}
        >
          <div>
            <Users size={16} color="#38bdf8" />
            <div style={{ marginTop: 4 }}>2–5 Players</div>
          </div>
          <div>
            <Layers size={16} color="#f59e0b" />
            <div style={{ marginTop: 4 }}>84 ODI Legends</div>
          </div>
          <div>
            <ShieldCheck size={16} color="#10b981" />
            <div style={{ marginTop: 4 }}>Secure Session</div>
          </div>
        </div>
      </div>
    </div>
  );
}
