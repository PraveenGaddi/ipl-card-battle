import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { api } from '../services/api.js';
import { SixerSticker } from '../components/CricketStickers.jsx';

export function JoinRoomPage({ session, onSaveName }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState(session?.displayName || '');
  const [roomId, setRoomId] = useState((searchParams.get('room') || '').toUpperCase());
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const paramRoom = searchParams.get('room');
    if (paramRoom) {
      setRoomId(paramRoom.toUpperCase());
    }
  }, [searchParams]);

  async function handleJoin(e) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanRoom = roomId.trim().toUpperCase();

    if (cleanName.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }
    if (!/^[A-Z0-9]{6}$/.test(cleanRoom)) {
      setError('Please enter a valid 6-character Room ID.');
      return;
    }

    setError('');
    setBusy(true);
    try {
      const activeSession = await onSaveName(cleanName);
      const { room } = await api.getRoomStatus(cleanRoom, activeSession.sessionToken);
      if (room.status !== 'waiting') {
        setError('This match has already started.');
        return;
      }
      if (room.joinable === false || (room.playerCount ?? room.players?.length ?? 0) >= room.maxPlayers) {
        setError(`Room ${cleanRoom} is full (${room.maxPlayers}/${room.maxPlayers} players).`);
        return;
      }
      navigate(`/lobby/${cleanRoom}`);
    } catch (err) {
      setError(err.message || 'Could not join room.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 560, margin: '36px auto' }}>
      <div className="panel" style={{ background: 'linear-gradient(155deg, rgba(22, 33, 58, 0.94), rgba(11, 17, 30, 0.96))' }}>
        <div className="page-hero-banner">
          <div>
            <span className="badge badge-blue" style={{ marginBottom: 8 }}>Enter Arena</span>
            <h1 className="font-display" style={{ margin: '4px 0 6px' }}>Join Private Room</h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              Enter your display name and the 6-character Room ID shared by your host.
            </p>
          </div>
          <SixerSticker label="Chase It Down!" />
        </div>

        <form onSubmit={handleJoin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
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
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
              Room ID
            </label>
            <input
              className="input"
              type="text"
              maxLength={6}
              placeholder="e.g. AB12CD"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              style={{ textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            <LogIn size={18} />
            {busy ? 'Checking Room...' : 'Join Waiting Lobby'}
          </button>
        </form>
      </div>
    </div>
  );
}
