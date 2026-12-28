import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PlusCircle, Copy, Check, ArrowRight } from 'lucide-react';
import { api } from '../services/api.js';
import { CenturySticker } from '../components/CricketStickers.jsx';

export function CreateRoomPage({ session, onSaveName }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState(session?.displayName || '');
  const [gameMode, setGameMode] = useState(() => {
    const m = searchParams.get('mode');
    if (m === 'teen_patti' || m === 'blind_rank') return m;
    return 'classic';
  });
  const [createdRoom, setCreatedRoom] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const inviteUrl = createdRoom
    ? `${window.location.origin}${window.location.pathname}#/join?room=${createdRoom.roomId}`
    : '';

  async function handleCreate(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const activeSession = await onSaveName(trimmed);
      const { room } = await api.createRoom(activeSession.sessionToken, gameMode);
      setCreatedRoom(room);
    } catch (err) {
      setError(err.message || 'Failed to create room');
    } finally {
      setBusy(false);
    }
  }

  async function copyInvite() {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="container" style={{ maxWidth: 620, margin: '36px auto' }}>
      <div className="panel" style={{ background: 'linear-gradient(155deg, rgba(22, 33, 58, 0.94), rgba(11, 17, 30, 0.96))' }}>
        <div className="page-hero-banner">
          <div>
            <span className="badge badge-gold" style={{ marginBottom: 8 }}>Host Match</span>
            <h1 className="font-display" style={{ margin: '4px 0 6px' }}>Create Private Room</h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              Host a 2–5 player Cricket Card Battle match and share the invite link with friends.
            </p>
          </div>
          <CenturySticker label="Set the Target!" />
        </div>

        {!createdRoom ? (
          <form onSubmit={handleCreate}>
            <label style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
              Your Display Name
            </label>
            <input
              className="input"
              type="text"
              maxLength={24}
              placeholder="Enter display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '14px 0 6px' }}>
              Select Game Mode
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <button
                type="button"
                className={`btn ${gameMode === 'classic' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setGameMode('classic')}
                style={{ justifyContent: 'center', fontSize: '0.84rem' }}
              >
                ⚔️ Cricket Cards Battle
              </button>
              <button
                type="button"
                className={`btn ${gameMode === 'teen_patti' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setGameMode('teen_patti')}
                style={{ justifyContent: 'center', fontSize: '0.84rem' }}
              >
                🃏 Cricket Teen Patti
              </button>
              <button
                type="button"
                className={`btn ${gameMode === 'blind_rank' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setGameMode('blind_rank')}
                style={{ justifyContent: 'center', fontSize: '0.84rem' }}
              >
                📊 Blind 1–10 Rank
              </button>
            </div>
            {error && (
              <div className="alert alert-error" style={{ marginTop: 12 }}>
                {error}
              </div>
            )}
            <div className="cta-row">
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <PlusCircle size={18} />
                {busy ? 'Creating...' : 'Create Room'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="alert alert-success">
              Room created! Share the Room ID or invite link below.
            </div>
            <div
              style={{
                background: 'var(--bg-navy)',
                padding: 16,
                borderRadius: 12,
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>ROOM ID</div>
                <div className="font-display" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-gold)' }}>
                  {createdRoom.roomId}
                </div>
              </div>
              <button type="button" className="btn btn-secondary" onClick={copyInvite}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy Invite Link'}
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/lobby/${createdRoom.roomId}`)}
            >
              Enter Waiting Lobby
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
