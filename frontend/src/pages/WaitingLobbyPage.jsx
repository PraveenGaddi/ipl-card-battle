import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Copy, Check, Play, Crown, LogOut } from 'lucide-react';
import { emitWithAck, getSocket } from '../services/socket.js';
import { audioService } from '../services/audioService.js';
import { RunnerSticker } from '../components/CricketStickers.jsx';
import { RoomChat } from '../components/RoomChat.jsx';

export function WaitingLobbyPage({ session }) {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [lobby, setLobby] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);

  const normalizedRoomId = (roomId || '').toUpperCase();
  const inviteUrl = `${window.location.origin}${window.location.pathname}#/join?room=${normalizedRoomId}`;

  useEffect(() => {
    if (!session?.sessionToken) {
      navigate(`/join?room=${normalizedRoomId}`);
      return;
    }

    const socket = getSocket(session.sessionToken);

    function handleRoomState(snapshot) {
      if (snapshot?.messages) {
        setMessages(snapshot.messages);
      }
      if (snapshot?.lobby) {
        setLobby(snapshot.lobby);
        if (snapshot.lobby.status === 'playing') {
          const gm = snapshot.lobby.gameMode;
          navigate(
            gm === 'teen_patti'
              ? `/teen-patti/${normalizedRoomId}`
              : gm === 'blind_rank'
              ? `/blind-rank/${normalizedRoomId}`
              : `/game/${normalizedRoomId}`
          );
        }
      }
    }

    function handleChatMessage(msg) {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    }

    function handleGameStarted(payload) {
      const mode = payload?.gameMode || lobby?.gameMode;
      navigate(
        mode === 'teen_patti'
          ? `/teen-patti/${normalizedRoomId}`
          : mode === 'blind_rank'
          ? `/blind-rank/${normalizedRoomId}`
          : `/game/${normalizedRoomId}`
      );
    }

    function handleRoomClosed() {
      setError('This room was closed.');
    }

    function handleConnectError(err) {
      if (err?.message === 'UNAUTHORIZED_SESSION') {
        setError('Your guest session expired (the server may have restarted). Please return Home and create or join a room again.');
      } else {
        setError('Unable to connect to game server.');
      }
    }

    socket.on('room_state', handleRoomState);
    socket.on('chat_message', handleChatMessage);
    socket.on('game_started', handleGameStarted);
    socket.on('room_closed', handleRoomClosed);
    socket.on('connect_error', handleConnectError);

    emitWithAck(socket, 'join_room', { roomId: normalizedRoomId }).then((res) => {
      if (!res.ok) {
        setError(res.error || 'Could not join room');
        return;
      }
      if (res.state?.messages) setMessages(res.state.messages);
      if (res.state?.lobby) {
        setLobby(res.state.lobby);
        if (res.state.lobby.status === 'playing') {
          const gm = res.state.lobby.gameMode;
          navigate(
            gm === 'teen_patti'
              ? `/teen-patti/${normalizedRoomId}`
              : gm === 'blind_rank'
              ? `/blind-rank/${normalizedRoomId}`
              : `/game/${normalizedRoomId}`
          );
        }
      }
    });

    return () => {
      socket.off('room_state', handleRoomState);
      socket.off('chat_message', handleChatMessage);
      socket.off('game_started', handleGameStarted);
      socket.off('room_closed', handleRoomClosed);
      socket.off('connect_error', handleConnectError);
    };
  }, [session, normalizedRoomId, navigate]);

  async function copyInvite() {
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleStart() {
    if (!session?.sessionToken) return;
    setStarting(true);
    setError('');
    audioService.unlockAudio();
    audioService.speak('The match is about to begin!', { priority: 'high', dedupeKey: `about_to_begin:${normalizedRoomId}` });
    const socket = getSocket(session.sessionToken);
    const res = await emitWithAck(socket, 'start_game');
    if (!res.ok) {
      setError(res.error || 'Could not start match');
      setStarting(false);
    }
  }

  async function handleLeave() {
    if (session?.sessionToken) {
      const socket = getSocket(session.sessionToken);
      if (socket.connected) {
        await emitWithAck(socket, 'leave_room', {}, 1500);
      }
    }
    navigate('/');
  }

  const isHost = lobby && session && lobby.hostId === session.sessionId;
  const playerCount = lobby?.players?.length || 0;
  const canStart = isHost && playerCount >= 2;

  if (!lobby && error) {
    return (
      <div className="container" style={{ maxWidth: 560, margin: '48px auto', textAlign: 'center' }}>
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <div className="badge badge-red">
            {/full/i.test(error) ? 'Room is Full (5/5)' : 'Cannot Join Room'}
          </div>
          <h2 className="font-display" style={{ margin: 0 }}>Room {normalizedRoomId}</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{error}</p>
          <div className="cta-row" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate('/join')}>
              Join Another Room
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeSocket = session?.sessionToken ? getSocket(session.sessionToken) : null;

  return (
    <div className="container" style={{ maxWidth: 1020, margin: '32px auto' }}>
      <div className="layout-with-chat">
        <div className="panel">
        <div className="page-hero-banner">
          <div>
            <span className="badge badge-blue">Waiting Lobby</span>
            <h1 className="font-display" style={{ margin: '6px 0 0' }}>
              Room: <span style={{ color: 'var(--accent-gold)' }}>{normalizedRoomId}</span>
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <RunnerSticker label="Warming Up" />
            <button type="button" className="btn btn-secondary" onClick={copyInvite}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Invite Copied' : 'Copy Invite Link'}
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginTop: 14 }}>
            {error}
          </div>
        )}

        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <strong>Joined Players</strong>
            <span className="badge badge-gold">
              {playerCount} / {lobby?.maxPlayers || 5} Players
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {lobby?.players?.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--bg-navy)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong>{p.name}</strong>
                  {p.id === session?.sessionId && <span className="badge badge-blue">You</span>}
                  {p.isHost && (
                    <span className="badge badge-gold">
                      <Crown size={12} /> Host
                    </span>
                  )}
                </div>
                <span className={`badge ${p.connected ? 'badge-green' : 'badge-red'}`}>
                  {p.connected ? 'Ready' : 'Disconnected'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 20, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          {playerCount < 2
            ? 'Waiting for at least 2 players to join before the host can start...'
            : isHost
              ? 'Ready! You can start the match now or wait for more players (up to 5).'
              : 'Waiting for the host to start the match...'}
        </div>

        <div className="cta-row" style={{ marginTop: 20 }}>
          {isHost && (
            <button type="button" className="btn btn-primary" disabled={!canStart || starting} onClick={handleStart}>
              <Play size={18} />
              {starting ? 'Starting Match...' : 'Start Game'}
            </button>
          )}
          <button type="button" className="btn btn-danger" onClick={handleLeave}>
            <LogOut size={18} />
            Leave Room
          </button>
        </div>
        </div>
        <RoomChat socket={activeSocket} session={session} messages={messages} />
      </div>
    </div>
  );
}
