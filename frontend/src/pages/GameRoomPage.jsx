import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Trophy, Layers, AlertTriangle, LogOut, Lock, X, Clock, Sparkles } from 'lucide-react';
import { emitWithAck, getSocket } from '../services/socket.js';
import { useGameAudio } from '../hooks/useGameAudio.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { OpponentPanel } from '../components/OpponentPanel.jsx';
import { RoomChat } from '../components/RoomChat.jsx';
import { ATTRIBUTE_LABELS, ATTRIBUTES } from '../utils/constants.js';

const TURN_TOTAL_SECONDS = 60;

export function GameRoomPage({ session }) {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const normalizedRoomId = (roomId || '').toUpperCase();

  const [roomState, setRoomState] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [inspectedCard, setInspectedCard] = useState(null);

  // Live countdown timer state
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Animated reveal state: 'idle' | 'countdown' | 'revealing' | 'spotlight'
  const [revealPhase, setRevealPhase] = useState('idle');
  const [countdownNum, setCountdownNum] = useState(3);
  const [revealedCount, setRevealedCount] = useState(0);
  const seenRoundIdRef = useRef(null);
  const animTimersRef = useRef([]);

  useEffect(() => {
    const tick = setInterval(() => setNowMs(Date.now()), 250);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!banner) return undefined;
    const t = setTimeout(() => setBanner(null), 4000);
    return () => clearTimeout(t);
  }, [banner]);

  useEffect(() => {
    if (!session?.sessionToken) {
      navigate(`/join?room=${normalizedRoomId}`);
      return;
    }

    const socket = getSocket(session.sessionToken);

    function clearAnimTimers() {
      for (const t of animTimersRef.current) clearTimeout(t);
      animTimersRef.current = [];
    }

    function handleRoomState(snapshot) {
      setRoomState(snapshot);
      if (snapshot?.messages) {
        setMessages(snapshot.messages);
      }

      const lastRes = snapshot?.match?.lastRoundResult;
      if (lastRes?.roundId && lastRes.roundId !== seenRoundIdRef.current) {
        seenRoundIdRef.current = lastRes.roundId;
        clearAnimTimers();

        const totalCards = lastRes.revealed?.length || 0;
        const stepMs = 2400; // 2.4s per card reveal

        // Phase 1: Show cards one by one
        setRevealPhase('revealing');
        setRevealedCount(1);
        setCountdownNum(3);

        for (let idx = 2; idx <= totalCards; idx += 1) {
          animTimersRef.current.push(
            setTimeout(() => {
              setRevealedCount(idx);
            }, (idx - 1) * stepMs)
          );
        }

        // Phase 2: Hide cards & run 3, 2, 1 countdown before winner announcement
        const countdownStartMs = Math.max(1, totalCards) * stepMs;
        animTimersRef.current.push(
          setTimeout(() => {
            setRevealPhase('countdown');
            setCountdownNum(3);
          }, countdownStartMs)
        );
        animTimersRef.current.push(setTimeout(() => setCountdownNum(2), countdownStartMs + 500));
        animTimersRef.current.push(setTimeout(() => setCountdownNum(1), countdownStartMs + 1000));

        // Phase 3: Big animated Winner Name + Winning Card Spotlight (3.6s)
        const spotlightStartMs = countdownStartMs + 1500;
        animTimersRef.current.push(
          setTimeout(() => {
            setRevealPhase('spotlight');
          }, spotlightStartMs)
        );

        // Phase 4: Unblock screen & start fresh 60s timer for next turn
        animTimersRef.current.push(
          setTimeout(() => {
            setRevealPhase('idle');
            if (snapshot?.match?.status === 'finished') {
              navigate(`/results/${normalizedRoomId}`, { state: { snapshot } });
            }
          }, spotlightStartMs + 3600)
        );
      } else if (snapshot?.match?.status === 'finished') {
        clearAnimTimers();
        setRevealPhase('idle');
        navigate(`/results/${normalizedRoomId}`, { state: { snapshot } });
      }
    }

    function handleEliminated(payload) {
      setBanner({
        type: 'error',
        text:
          payload.reason === 'disconnect_timeout'
            ? `${payload.playerName} timed out (60s) and was eliminated.`
            : `${payload.playerName} ran out of cards and was eliminated!`,
      });
    }

    function handleDisconnected(payload) {
      setBanner({
        type: 'info',
        text: `${payload.playerName} disconnected. 60-second reconnect window active.`,
      });
    }

    function handleReconnected(payload) {
      setBanner({
        type: 'success',
        text: `${payload.playerName} reconnected!`,
      });
    }

    function handleTieStarted(payload) {
      setBanner({
        type: 'info',
        text: `Tie on ${ATTRIBUTE_LABELS[payload.attribute] || payload.attribute}! ${payload.potSize} cards in the central pot.`,
      });
    }

    function handleConnectError(err) {
      if (err?.message === 'UNAUTHORIZED_SESSION') {
        setLoadError('Your guest session expired (the server may have restarted). Please return Home to start a new session.');
      } else {
        setLoadError('Unable to connect to the game server.');
      }
    }

    function handleChatMessage(msg) {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    }

    socket.on('room_state', handleRoomState);
    socket.on('chat_message', handleChatMessage);
    socket.on('player_eliminated', handleEliminated);
    socket.on('player_disconnected', handleDisconnected);
    socket.on('player_reconnected', handleReconnected);
    socket.on('tie_started', handleTieStarted);
    socket.on('connect_error', handleConnectError);

    // Ensure joined & synced (supports page refresh / reconnect)
    emitWithAck(socket, 'join_room', { roomId: normalizedRoomId }).then((res) => {
      if (!res.ok) {
        setLoadError(res.error || 'Could not sync match state.');
        setBanner({ type: 'error', text: res.error || 'Could not sync match state.' });
        return;
      }
      if (res.state) {
        setLoadError('');
        handleRoomState(res.state);
      }
    });

    return () => {
      clearAnimTimers();
      socket.off('room_state', handleRoomState);
      socket.off('chat_message', handleChatMessage);
      socket.off('player_eliminated', handleEliminated);
      socket.off('player_disconnected', handleDisconnected);
      socket.off('player_reconnected', handleReconnected);
      socket.off('tie_started', handleTieStarted);
      socket.off('connect_error', handleConnectError);
    };
  }, [session, normalizedRoomId, navigate]);

  async function handleSelectAttribute(attribute) {
    if (!roomState?.match || submitting) return;
    setSubmitting(true);
    try {
      const socket = getSocket(session.sessionToken);
      const res = await emitWithAck(socket, 'select_attribute', {
        attribute,
        roundId: roomState.match.roundId,
      });
      if (!res.ok) {
        setBanner({ type: 'error', text: res.error || 'Action rejected by server.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCounterChallenge(newAttribute) {
    if (!roomState?.match || submitting) return;
    setSubmitting(true);
    try {
      const socket = getSocket(session.sessionToken);
      const res = await emitWithAck(socket, 'counter_challenge', {
        attribute: newAttribute,
        roundId: roomState.match.roundId,
      });
      if (!res.ok) {
        setBanner({ type: 'error', text: res.error || 'Counter-Challenge rejected.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSwapCard() {
    if (!roomState?.match || submitting) return;
    setSubmitting(true);
    try {
      const socket = getSocket(session.sessionToken);
      const res = await emitWithAck(socket, 'swap_card', {
        roundId: roomState.match.roundId,
      });
      if (!res.ok) {
        setBanner({ type: 'error', text: res.error || 'Card Swap rejected.' });
      } else {
        setBanner({ type: 'success', text: 'Card swapped! Your 2nd card is now on top.' });
      }
    } finally {
      setSubmitting(false);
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

  const match = roomState?.match;
  const lobby = roomState?.lobby;
  const activeSocket = session?.sessionToken ? getSocket(session.sessionToken) : null;

  const msLeft =
    revealPhase === 'idle' && match?.turnDeadline
      ? Math.max(0, match.turnDeadline - nowMs)
      : TURN_TOTAL_SECONDS * 1000;
  const secondsLeft = Math.min(TURN_TOTAL_SECONDS, Math.ceil(msLeft / 1000));

  const lastResult = match?.lastRoundResult;
  const orderedRevealed = lastResult?.revealed
    ? [
        ...lastResult.revealed.filter((r) => r.playerId === lastResult.selectedByPlayerId),
        ...lastResult.revealed.filter((r) => r.playerId !== lastResult.selectedByPlayerId),
      ]
    : [];

  useGameAudio({
    socket: activeSocket,
    session,
    match,
    secondsLeft,
    revealPhase,
    revealedCount,
    orderedRevealed,
  });

  if (!match || !lobby) {
    return (
      <div className="container" style={{ maxWidth: 560, margin: '48px auto', textAlign: 'center' }}>
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          {loadError ? (
            <>
              <div className="badge badge-red">Match Unavailable</div>
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{loadError}</p>
              <div className="cta-row" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
                  Return Home
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/join')}>
                  Join Another Room
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Connecting to Room {normalizedRoomId}...</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Syncing match state with the server.
              </div>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
                Cancel &amp; Return Home
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const myPlayer = match.players.find((p) => p.id === session.sessionId);
  const opponents = match.players.filter((p) => p.id !== session.sessionId);
  const lobbyById = new Map(lobby.players.map((p) => [p.id, p]));
  const activeCount = match.players.filter((p) => !p.eliminated).length;
  const isChallengeWindow = match.status === 'challenge_window' && Boolean(match.pendingChallenge);
  const challengeMsLeft = isChallengeWindow ? Math.max(0, match.pendingChallenge.deadline - nowMs) : 0;
  const challengeSecondsLeft = Math.ceil(challengeMsLeft / 1000);
  const canCounterChallenge =
    isChallengeWindow &&
    !match.pendingChallenge.counteredBy &&
    !myPlayer?.eliminated &&
    myPlayer?.counterTokens > 0 &&
    match.pendingChallenge.callerId !== session.sessionId &&
    match.activeParticipants?.includes(session.sessionId);

  const canSwapCard =
    isChallengeWindow &&
    !myPlayer?.eliminated &&
    myPlayer?.swapTokens > 0 &&
    (myPlayer?.cardCount ?? 0) >= 2 &&
    match.activeParticipants?.includes(session.sessionId);

  const isMyTurn =
    !isChallengeWindow &&
    match.currentTurnPlayerId === session.sessionId &&
    !myPlayer?.eliminated &&
    match.status !== 'finished';
  const currentTurnPlayer = match.players.find((p) => p.id === match.currentTurnPlayerId);

  const timerPct = Math.min(100, Math.max(0, (msLeft / (TURN_TOTAL_SECONDS * 1000)) * 100));
  const timerClass = secondsLeft <= 7 ? 'urgent' : secondsLeft <= 15 ? 'warn' : '';
  const timerBarColor =
    secondsLeft <= 7 ? 'var(--accent-red)' : secondsLeft <= 15 ? 'var(--accent-gold)' : 'var(--accent-blue)';
  const attrDisplay = (key) =>
    key === 'overallRating' ? 'Overall Rating (Timeout)' : ATTRIBUTE_LABELS[key] || key;

  return (
    <div className="container">
      {/* Top Status Bar */}
      <div className="game-topbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <span className="badge badge-gold">Room: {normalizedRoomId}</span>
          <span className="badge badge-blue">
            Round #{revealPhase !== 'idle' && lastResult ? lastResult.roundNumber : match.roundNumber}
            {match.maxRounds ? ` / ${match.maxRounds}` : ''}
          </span>
          <span className="badge badge-green">
            Active Players: {activeCount}/{match.players.length}
          </span>
          {!myPlayer?.eliminated && (
            <>
              <span className={`badge ${myPlayer?.counterTokens > 0 ? 'badge-gold' : 'badge-red'}`}>
                ⚡ Counter: {myPlayer?.counterTokens ?? 0}
              </span>
              <span className={`badge ${myPlayer?.swapTokens > 0 ? 'badge-blue' : 'badge-red'}`}>
                🔄 Swap: {myPlayer?.swapTokens ?? 0}
              </span>
            </>
          )}
          {match.centralPotCount > 0 && (
            <span className="badge badge-red">
              <Layers size={13} /> Tie Pot: {match.centralPotCount} cards
            </span>
          )}
        </div>

        <button type="button" className="btn btn-danger" style={{ padding: '7px 12px', fontSize: '0.85rem' }} onClick={handleLeave}>
          <LogOut size={15} />
          Leave Match
        </button>
      </div>

      {banner && (
        <div className={`alert alert-${banner.type}`} style={{ marginBottom: 14 }}>
          {banner.text}
        </div>
      )}

      {/* Main Layout: Arena + Dugout Chat Sidebar (Chat stays interactive even during reveal!) */}
      <div className="layout-with-chat">
        <div style={{ position: 'relative' }}>
          {revealPhase !== 'idle' && lastResult ? (
            <div className="arena-center" style={{ minHeight: 380 }}>
              {revealPhase === 'revealing' && (
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Selected Attribute: </span>
                      <span style={{ color: 'var(--accent-gold)' }}>{attrDisplay(lastResult.attribute)}</span>
                    </div>
                    <span className="badge badge-blue">
                      Revealing {Math.min(revealedCount, orderedRevealed.length)} / {orderedRevealed.length}
                    </span>
                  </div>

                  <div className="revealed-grid">
                    {orderedRevealed.slice(0, revealedCount).map((entry) => (
                      <div key={`seq-${lastResult.roundNumber}-${entry.playerId}`}>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: 6, fontWeight: 700 }}>
                          {entry.playerName}
                          {entry.playerId === lastResult.selectedByPlayerId && !lastResult.isTimeoutWin ? (
                            <span className="badge badge-gold" style={{ marginLeft: 6 }}>Selected</span>
                          ) : null}
                        </div>
                        <PlayerCard
                          card={entry.card}
                          variant="revealed"
                          highlightedAttribute={lastResult.attribute}
                          isWinner={false}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {revealPhase === 'countdown' && (
                <div className="countdown-stage" style={{ margin: '24px 0' }}>
                  <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                    All cards locked! Announcing the winner in...
                  </div>
                  <div key={countdownNum} className="countdown-number" style={{ fontSize: '5rem' }}>
                    {countdownNum}
                  </div>
                </div>
              )}

              {revealPhase === 'spotlight' && (
                <div className="winner-big-stage">
                  {lastResult.outcome === 'win' ? (
                    <>
                      <div className="confetti-burst" aria-hidden="true">
                        <span className="confetti-dot" style={{ background: '#f59e0b' }} />
                        <span className="confetti-dot" style={{ background: '#38bdf8' }} />
                        <span className="confetti-dot" style={{ background: '#10b981' }} />
                        <span className="confetti-dot" style={{ background: '#a855f7' }} />
                      </div>
                      <span className="badge badge-gold" style={{ marginBottom: 8 }}>
                        <Trophy size={13} /> {lastResult.isTimeoutWin ? 'Timeout Winner' : 'Round Winner'}
                      </span>
                      <div className="winner-big-name">{lastResult.winnerName}</div>
                      <div style={{ color: '#a7f3d0', fontWeight: 700, marginBottom: 16 }}>
                        Wins {lastResult.cardsWonCount} cards on {attrDisplay(lastResult.attribute)}!
                      </div>
                      {(() => {
                        const winEntry = lastResult.revealed.find((r) => r.playerId === lastResult.winnerId);
                        return winEntry ? (
                          <div style={{ maxWidth: 320, margin: '0 auto' }}>
                            <PlayerCard
                              card={winEntry.card}
                              variant="revealed"
                              highlightedAttribute={lastResult.attribute}
                              isWinner
                            />
                          </div>
                        ) : null;
                      })()}
                    </>
                  ) : (
                    <>
                      <span className="badge badge-gold" style={{ marginBottom: 8 }}>Tie-Break!</span>
                      <div className="winner-big-name" style={{ color: '#fcd34d' }}>IT&apos;S A TIE!</div>
                      <div style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {lastResult.tiedPlayerNames?.join(' & ')} — {lastResult.potSize} cards in the central pot!
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Opponents Row */}
              <div className="opponents-row">
                {opponents.map((opp) => (
                  <OpponentPanel
                    key={opp.id}
                    player={opp}
                    lobbyPlayer={lobbyById.get(opp.id)}
                    isCurrentTurn={match.currentTurnPlayerId === opp.id && !opp.eliminated}
                  />
                ))}
              </div>

              {/* Center Battle Arena */}
              <div className="arena-center">
                {isChallengeWindow ? (
                  <div className="turn-stage">
                    <div className="turn-header-row">
                      <div>
                        <span className="badge badge-gold" style={{ marginBottom: 6 }}>
                          ⚡ Counter-Challenge Window
                        </span>
                        <div style={{ fontWeight: 700, fontSize: '1.08rem' }}>
                          <strong>{match.pendingChallenge.callerName}</strong> selected{' '}
                          <span style={{ color: 'var(--accent-gold)' }}>
                            {attrDisplay(match.pendingChallenge.attribute)}
                          </span>
                          !
                        </div>
                      </div>
                      <div className="timer-pill urgent">
                        <Clock size={15} />
                        <span>{challengeSecondsLeft}s</span>
                      </div>
                    </div>

                    <div className="timer-bar-track">
                      <div
                        className="timer-bar-fill"
                        style={{
                          width: `${Math.min(100, (challengeMsLeft / 5000) * 100)}%`,
                          backgroundColor: 'var(--accent-gold)',
                        }}
                      />
                    </div>

                    {canSwapCard && (
                      <div style={{ marginTop: 10, marginBottom: 8, padding: '10px 12px', borderRadius: 10, background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.35)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                        <div style={{ fontSize: '0.86rem', color: '#bae6fd' }}>
                          <strong>🔄 1-Time Card Swap:</strong> Send your top card to the bottom and bring{' '}
                          <strong style={{ color: '#fff' }}>{match.myDeck?.[1]?.name || 'your 2nd card'}</strong> to the top!
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                          disabled={submitting}
                          onClick={handleSwapCard}
                        >
                          🔄 Swap Top Card
                        </button>
                      </div>
                    )}

                    {match.pendingChallenge.counteredBy && (
                      <div className="alert alert-info" style={{ marginTop: 8, marginBottom: 8, padding: '8px 12px', fontSize: '0.85rem' }}>
                        ⚡ <strong>{match.pendingChallenge.counteredBy.playerName}</strong> Counter-Challenged! Attribute switched to{' '}
                        <strong>{attrDisplay(match.pendingChallenge.attribute)}</strong>.
                      </div>
                    )}

                    {canCounterChallenge ? (
                      <div style={{ marginTop: 8 }}>
                        <div style={{ fontSize: '0.86rem', color: '#fcd34d', fontWeight: 600, marginBottom: 8 }}>
                          Use your 1-time Counter Token to override this round&apos;s attribute:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {ATTRIBUTES.filter((a) => a.key !== match.pendingChallenge.attribute).map((attr) => (
                            <button
                              key={attr.key}
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.78rem', borderColor: 'rgba(245, 158, 11, 0.5)' }}
                              disabled={submitting}
                              onClick={() => handleCounterChallenge(attr.key)}
                            >
                              ⚡ {attr.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : !canSwapCard ? (
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                        {match.pendingChallenge.callerId === session.sessionId
                          ? 'Waiting to see if an opponent uses a Counter-Challenge or Card Swap...'
                          : 'Waiting for tactical window to close...'}
                      </div>
                    ) : null}
                  </div>
                ) : match.status !== 'finished' && (
                  <div className="turn-stage">
                    <div className="turn-header-row">
                      <div>
                        {match.status === 'tie_break' ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fcd34d', fontWeight: 700 }}>
                            <AlertTriangle size={18} />
                            TIE-BREAK ROUND — Locked Attribute: {attrDisplay(match.lockedAttribute)}
                          </div>
                        ) : isMyTurn ? (
                          <div style={{ fontWeight: 700, fontSize: '1.08rem', color: 'var(--accent-gold)' }}>
                            Your Turn! Select an international cricket attribute from your top card below.
                          </div>
                        ) : (
                          <div className="choosing-loader">
                            <div className="choosing-dots">
                              <span />
                              <span />
                              <span />
                            </div>
                            <span>
                              <strong style={{ color: 'var(--text-primary)' }}>{currentTurnPlayer?.name}</strong> is choosing the attribute
                            </span>
                          </div>
                        )}
                      </div>

                      <div className={`timer-pill ${timerClass}`}>
                        <Clock size={15} />
                        <span>{secondsLeft}s</span>
                      </div>
                    </div>

                    <div className="timer-bar-track">
                      <div className="timer-bar-fill" style={{ width: `${timerPct}%`, backgroundColor: timerBarColor }} />
                    </div>
                  </div>
                )}

                {lastResult && (
                  <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Last Round (#{lastResult.roundNumber}) — Compared{' '}
                        <strong style={{ color: 'var(--accent-gold)' }}>
                          {attrDisplay(lastResult.attribute)}
                        </strong>
                      </div>
                      {lastResult.outcome === 'win' ? (
                        <span className="badge badge-green">
                          <Trophy size={13} /> {lastResult.winnerName} won {lastResult.cardsWonCount} cards
                        </span>
                      ) : (
                        <span className="badge badge-gold">
                          Tied! ({lastResult.tiedPlayerNames?.join(', ')}) — {lastResult.potSize} cards in pot
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom: Current Player's Top Card */}
              <div className="player-hand-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h2 className="font-display" style={{ margin: 0 }}>
                    Your Top Card ({myPlayer?.name})
                  </h2>
                  <span className="badge badge-blue">
                    {match.myCardCount} {match.myCardCount === 1 ? 'card' : 'cards'} left
                  </span>
                </div>

                {myPlayer?.eliminated ? (
                  <div className="panel" style={{ textAlign: 'center', borderColor: 'rgba(239, 68, 68, 0.45)' }}>
                    <div className="badge badge-red" style={{ marginBottom: 8 }}>
                      Eliminated{' '}
                      {myPlayer.eliminationOrder
                        ? `${myPlayer.eliminationOrder}${
                            myPlayer.eliminationOrder === 1
                              ? 'st'
                              : myPlayer.eliminationOrder === 2
                                ? 'nd'
                                : myPlayer.eliminationOrder === 3
                                  ? 'rd'
                                  : 'th'
                          }`
                        : ''}
                    </div>
                    <h3 className="font-display" style={{ margin: '4px 0' }}>Spectator Mode</h3>
                    <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                      You have been eliminated from play. You can watch the remaining rounds live and chat in Dugout
                      Chat until the final winner is declared!
                    </p>
                  </div>
                ) : match.myTopCard ? (
                  <PlayerCard
                    card={match.myTopCard}
                    variant="full"
                    selectable={isMyTurn && revealPhase === 'idle'}
                    lockedAttribute={match.status === 'tie_break' ? match.lockedAttribute : null}
                    onSelectAttribute={handleSelectAttribute}
                    disabled={submitting || revealPhase !== 'idle'}
                  />
                ) : (
                  <div className="panel">No card available.</div>
                )}
              </div>

              {/* Read-only Deck Viewer (Cannot Reorder) */}
              {!myPlayer?.eliminated && match.myDeck?.length > 0 && (
                <section className="deck-drawer" style={{ marginBottom: 36 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <h3 className="font-display" style={{ margin: 0, fontSize: '1.25rem' }}>
                        Your Cards in Hand ({match.myDeck.length})
                      </h3>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Click any card to inspect its stats. Only your #1 Top Card can be played.
                      </div>
                    </div>
                    <span className="badge badge-blue">
                      <Lock size={12} /> Order Locked by Server
                    </span>
                  </div>

                  <div className="deck-strip">
                    {match.myDeck.map((card, idx) => (
                      <div
                        key={`${card.id}-${idx}`}
                        className="deck-item-wrap"
                        onClick={() => setInspectedCard({ card, position: idx + 1 })}
                      >
                        <span className={`deck-pos-badge ${idx === 0 ? 'top-pos' : ''}`}>
                          {idx === 0 ? '#1 Active Top' : `#${idx + 1}`}
                        </span>
                        <PlayerCard card={card} variant="preview" />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        <RoomChat socket={activeSocket} session={session} messages={messages} />
      </div>

      {/* Read-only Card Inspector Modal */}
      {inspectedCard && (
        <div className="modal-backdrop" onClick={() => setInspectedCard(null)}>
          <div className="modal-card-box" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-gold">
                Deck Position #{inspectedCard.position} (Read-Only)
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 10px' }}
                onClick={() => setInspectedCard(null)}
              >
                <X size={16} /> Close
              </button>
            </div>
            <PlayerCard card={inspectedCard.card} variant="full" selectable={false} />
          </div>
        </div>
      )}
    </div>
  );
}
