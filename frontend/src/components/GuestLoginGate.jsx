import { useState } from 'react';
import { LogIn, ShieldCheck, Users, Layers } from 'lucide-react';
import { audioService } from '../services/audioService.js';
import { RunnerSticker } from './CricketStickers.jsx';

export function GuestLoginGate({ onLogin, subtitle = 'Enter a guest display name to access IPL Card Battle.' }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      audioService.unlockAudio();
      audioService.speak('Welcome to Cricket Card Battle!', { priority: 'normal', dedupeKey: 'welcome_guest_login' });
      await onLogin(trimmed);
    } catch (err) {
      setError(err.message || 'Could not start guest session.');
    } finally {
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

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            <LogIn size={18} />
            {busy ? 'Signing In as Guest...' : 'Login as Guest'}
          </button>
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
            <div style={{ marginTop: 4 }}>200 World Cards</div>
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
