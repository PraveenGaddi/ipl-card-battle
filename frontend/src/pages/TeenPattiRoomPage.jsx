import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, XCircle, LogOut, Trophy, Sparkles, ArrowRight, Layers } from 'lucide-react';
import { emitWithAck, getSocket } from '../services/socket.js';
import { PlayerCard, HiddenCardBack } from '../components/PlayerCard.jsx';
import { RoomChat } from '../components/RoomChat.jsx';
import { useSpecialGameMusic } from '../hooks/useSpecialGameMusic.js';

export function TeenPattiRoomPage({ session }) {
  useSpecialGameMusic();
  const { roomId } = useParams();
  const navigate = useNavigate();
  const normalizedRoomId = (roomId || '').toUpperCase();

  const [roomState, setRoomState] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!session?.sessionToken) {
      navigate(`/join?room=${normalizedRoomId}`);
      return;
    }

    const socket = getSocket(session.sessionToken);

    function handleRoomState(snapshot) {
      setRoomState(snapshot);
      if (snapshot?.messages) setMessages(snapshot.messages);
    }

    function handleChatMessage(msg) {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    }

    function syncRoom() {
      emitWithAck(socket, 'join_room', { roomId: normalizedRoomId }).then((res) => {
        if (!res.ok) {
          setError(res.error || 'Failed to sync Teen Patti room.');
          return;
        }
        if (res.state) handleRoomState(res.state);
      });
    }

    socket.on('room_state', handleRoomState);
    socket.on('chat_message', handleChatMessage);
    socket.on('connect', syncRoom);

    syncRoom();

    return () => {
      socket.off('room_state', handleRoomState);
      socket.off('chat_message', handleChatMessage);
      socket.off('connect', syncRoom);
    };
  }, [session, normalizedRoomId, navigate]);

  async function sendAction(action, extra = {}) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const socket = getSocket(session.sessionToken);
      const res = await emitWithAck(socket, 'teen_patti_action', { action, ...extra });
      if (!res.ok) setError(res.error || 'Action rejected');
    } finally {
      setBusy(false);
    }
  }

  async function handleLeave() {
    const socket = getSocket(session.sessionToken);
    if (socket.connected) await emitWithAck(socket, 'leave_room', {}, 1500);
    navigate('/special-games');
  }

  const tp = roomState?.teenPatti;
  const activeSocket = session?.sessionToken ? getSocket(session.sessionToken) : null;

  if (!tp) {
    return (
      <div className="container" style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center' }}>
        <div className="panel">
          <div style={{ fontWeight: 700 }}>{error || `Connecting to Cricket Teen Patti Room ${normalizedRoomId}...`}</div>
          <button type="button" className="btn btn-secondary" style={{ marginTop: 14 }} onClick={() => navigate('/')}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const me = tp.players.find((p) => p.id === session.sessionId);
  const opponents = tp.players.filter((p) => p.id !== session.sessionId);
  const isMyTurn = tp.status === 'playing' && tp.currentTurnPlayerId === session.sessionId;
  const canReviewShow = tp.status === 'show_pending' && tp.pendingShow && tp.pendingShow.callerId !== session.sessionId;

  return (
    <div className="container">
      <div className="game-topbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-gold">🃏 Cricket Teen Patti • {normalizedRoomId}</span>
          <span className="badge badge-blue">Round {tp.roundNumber} / {tp.maxRounds}</span>
          <span className="badge badge-green">Your Score: {me?.points ?? 0} pts</span>
          <span className="badge badge-gold">Deck: {tp.drawPileCount}</span>
        </div>
        <button type="button" className="btn btn-danger" style={{ padding: '7px 12px', fontSize: '0.84rem' }} onClick={handleLeave}>
          <LogOut size={15} /> Leave
        </button>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="layout-with-chat">
        <div>
          {/* Opponents */}
          <div className="opponents-row">
            {opponents.map((op) => (
              <div key={op.id} className={`opponent-panel ${tp.currentTurnPlayerId === op.id && tp.status === 'playing' ? 'active-turn' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong>{op.name}</strong>
                  <span className="badge badge-gold">{op.points} pts</span>
                </div>
                {op.lastAction && <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{op.lastAction}</div>}
                <HiddenCardBack label="3 Cards" />
              </div>
            ))}
          </div>

          {/* Center Table Controls */}
          <div className="arena-center">
            {tp.status === 'match_finished' ? (
              <div style={{ textAlign: 'center', padding: 12 }}>
                <Trophy size={38} color="#f59e0b" />
                <h2 className="font-display" style={{ margin: '8px 0 4px' }}>
                  Final Results (5 Rounds Complete!)
                </h2>
                <div style={{ color: 'var(--accent-gold)', fontWeight: 700, marginBottom: 14 }}>
                  Champion: {tp.players.find((p) => p.id === tp.winnerId)?.name || 'Winner'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 420, margin: '0 auto 16px' }}>
                  {[...tp.players].sort((a, b) => b.points - a.points).map((p, i) => (
                    <div key={p.id} className="hub-feed-row">
                      <span>#{i + 1} <strong>{p.name}</strong></span>
                      <strong style={{ color: p.points >= 0 ? '#6ee7b7' : '#fca5a5' }}>{p.points} pts</strong>
                    </div>
                  ))}
                </div>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/special-games')}>
                  Back to Special Games
                </button>
              </div>
            ) : tp.status === 'show_pending' && tp.pendingShow ? (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div>
                    <span className="badge badge-gold">SHOW CALLED!</span>
                    <h3 className="font-display" style={{ margin: '6px 0 2px' }}>
                      {tp.pendingShow.callerName} called SHOW — Verify 1 Batter + 1 All-rounder + 1 Bowler (Same Team)
                    </h3>
                    <div style={{ fontSize: '0.84rem', color: tp.pendingShow.isRuleValid ? '#6ee7b7' : '#fca5a5' }}>
                      {tp.pendingShow.isRuleValid
                        ? '✓ Rule Check: Valid Same-Team Trio!'
                        : '✕ Rule Check: Does NOT satisfy 1 Batter + 1 All-rounder + 1 Bowler from same team!'}
                    </div>
                  </div>
                  {canReviewShow ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }} disabled={busy} onClick={() => sendAction('approve_show')}>
                        <CheckCircle size={16} /> Approve (+100 / +50)
                      </button>
                      <button type="button" className="btn btn-danger" disabled={busy} onClick={() => sendAction('reject_show')}>
                        <XCircle size={16} /> Reject (-50 pts)
                      </button>
                    </div>
                  ) : (
                    <span className="badge badge-blue">Waiting for other players to Approve or Reject...</span>
                  )}
                </div>

                <div className="revealed-grid">
                  {tp.pendingShow.cards.map((c) => (
                    <PlayerCard key={c.id} card={c} variant="preview" selectable={false} />
                  ))}
                </div>
              </div>
            ) : tp.status === 'round_finished' && tp.lastRoundResult ? (
              <div style={{ textAlign: 'center' }}>
                <span className="badge badge-green" style={{ marginBottom: 8 }}>Round #{tp.lastRoundResult.roundNumber} Complete</span>
                <h2 className="font-display" style={{ margin: '4px 0' }}>
                  1st: {tp.lastRoundResult.winnerName} (+100 pts)
                  {tp.lastRoundResult.runnerUpName ? ` • 2nd: ${tp.lastRoundResult.runnerUpName} (+50 pts)` : ''}
                </h2>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', marginBottom: 14 }}>
                  Approved by {tp.lastRoundResult.approvedBy} • Others: 0 pts
                </div>
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => sendAction('next_round')}>
                  Start Round {tp.roundNumber + 1} of {tp.maxRounds} <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                      {isMyTurn ? (
                        <span style={{ color: 'var(--accent-gold)' }}>
                          {me?.drawnCard
                            ? 'Tap a card below to swap, or discard the drawn card.'
                            : 'Your Turn: Draw a card, or hit SHOW if your trio is ready!'}
                        </span>
                      ) : (
                        <span>Waiting for <strong>{tp.players.find((p) => p.id === tp.currentTurnPlayerId)?.name}</strong>...</span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6, fontSize: '0.74rem' }}>
                      <span className="badge badge-blue">1. Draw</span>
                      <span className="badge badge-blue">2. Swap/Discard</span>
                      <span className="badge badge-gold">3. Same-Team Trio (Bat+AR+Bowl) → SHOW!</span>
                    </div>
                  </div>
                </div>

                {isMyTurn && !me?.drawnCard && (
                  <div className="cta-row" style={{ marginTop: 12 }}>
                    <button type="button" className="btn btn-primary" disabled={busy} onClick={() => sendAction('draw_deck')}>
                      <Layers size={16} /> Draw from Deck
                    </button>
                    {tp.topDiscard && (
                      <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => sendAction('draw_discard')}>
                        Pick Discard: {tp.topDiscard.name} ({tp.topDiscard.country})
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ background: me?.isValidShow ? 'linear-gradient(135deg, #10b981, #059669)' : undefined }}
                      disabled={busy}
                      onClick={() => sendAction('show')}
                    >
                      <Sparkles size={16} /> {me?.isValidShow ? 'SHOW! (Trio Ready!)' : 'SHOW! (Bluff)'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Newly Drawn Card (4th card to swap/discard) */}
          {me?.drawnCard && (
            <div className="panel" style={{ marginBottom: 16, borderColor: 'rgba(245, 158, 11, 0.5)' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <strong style={{ color: 'var(--accent-gold)', fontSize: '0.9rem' }}>
                  Drawn Card — Swap with a card below or discard:
                </strong>
                <button type="button" className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.8rem' }} disabled={busy} onClick={() => sendAction('discard', { cardIndex: 3 })}>
                  Discard Drawn
                </button>
              </div>
              <PlayerCard card={me.drawnCard} variant="preview" selectable={false} />
            </div>
          )}

          {/* Player's 3-Card Hand */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <h3 className="font-display" style={{ margin: 0 }}>Your 3-Card Hand</h3>
              <span className={`badge ${me?.isValidShow ? 'badge-green' : 'badge-blue'}`} style={{ whiteSpace: 'normal', textAlign: 'left' }}>
                {me?.isValidShow ? '✓ Trio Ready! Hit SHOW' : 'Goal: 1 Bat + 1 AR + 1 Bowl (Same Team)'}
              </span>
            </div>
            <div className="revealed-grid">
              {(me?.cards || []).map((c, idx) => (
                <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <PlayerCard card={c} variant="preview" selectable={false} />
                  {me?.drawnCard && isMyTurn && (
                    <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 10px' }} disabled={busy} onClick={() => sendAction('discard', { cardIndex: idx })}>
                      Swap &amp; Discard {c.name}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <RoomChat socket={activeSocket} session={session} messages={messages} />
      </div>
    </div>
  );
}
