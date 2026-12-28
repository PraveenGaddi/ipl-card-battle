import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Trophy, Bot, LogOut, RotateCcw, Lock } from 'lucide-react';
import { api } from '../services/api.js';
import { emitWithAck, getSocket } from '../services/socket.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { RoomChat } from '../components/RoomChat.jsx';
import { formatStatValue } from '../utils/constants.js';
import { shuffleCards } from '../utils/teenPatti.js';
import { useSpecialGameMusic } from '../hooks/useSpecialGameMusic.js';

const SOLO_CATEGORIES = [
  { key: 'runs', label: 'ODI Runs' },
  { key: 'wickets', label: 'ODI Wickets' },
  { key: 'sixes', label: 'ODI Sixes' },
  { key: 'matches', label: 'ODI Matches' },
  { key: 'catches', label: 'ODI Catches' },
];

function scoreSoloSlots(slots, trueOrderIds) {
  let score = 0;
  let exactMatches = 0;
  const breakdown = slots.map((card, slotIdx) => {
    const trueIdx = trueOrderIds.indexOf(card.id);
    const diff = Math.abs(slotIdx - trueIdx);
    const pts = Math.max(0, 10 - diff * 2);
    if (diff === 0) exactMatches += 1;
    score += pts;
    return { slotRank: slotIdx + 1, trueRank: trueIdx + 1, cardName: card.name, pts };
  });
  return { score, exactMatches, breakdown };
}

export function BlindRankPage({ session }) {
  useSpecialGameMusic();
  const { roomId } = useParams();
  const navigate = useNavigate();
  const isMultiplayer = Boolean(roomId);
  const normalizedRoomId = (roomId || '').toUpperCase();

  // Multiplayer state
  const [roomState, setRoomState] = useState(null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Solo state
  const [masterCards, setMasterCards] = useState([]);
  const [soloState, setSoloState] = useState(null);

  function startSoloGame(cards) {
    const cat = SOLO_CATEGORIES[Math.floor(Math.random() * SOLO_CATEGORIES.length)];
    const eligible = cards.filter((c) => typeof c.stats?.[cat.key] === 'number');
    const sequence = shuffleCards(eligible).slice(0, 10);
    const trueOrder = [...sequence].sort((a, b) => (b.stats[cat.key] ?? 0) - (a.stats[cat.key] ?? 0));
    setSoloState({
      category: cat,
      sequence,
      trueOrder,
      slots: Array(10).fill(null),
      step: 0,
      finished: false,
      evalResult: null,
    });
  }

  useEffect(() => {
    if (!isMultiplayer) {
      api.getAllCards().then((res) => {
        if (res?.cards?.length) {
          setMasterCards(res.cards);
          startSoloGame(res.cards);
        }
      });
      return undefined;
    }

    if (!session?.sessionToken) {
      navigate(`/join?room=${normalizedRoomId}`);
      return undefined;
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
          setError(res.error || 'Could not sync Blind Ranking room.');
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
  }, [isMultiplayer, session, normalizedRoomId, navigate]);

  async function handleLockSlot(slotIndex) {
    if (isMultiplayer) {
      if (busy) return;
      setBusy(true);
      setError('');
      try {
        const socket = getSocket(session.sessionToken);
        const res = await emitWithAck(socket, 'blind_rank_place', { slotIndex });
        if (!res.ok) setError(res.error || 'Could not lock rank');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!soloState || soloState.finished || soloState.slots[slotIndex] !== null) return;
    const nextSlots = [...soloState.slots];
    nextSlots[slotIndex] = soloState.sequence[soloState.step];
    const nextStep = soloState.step + 1;
    if (nextStep >= 10) {
      const ev = scoreSoloSlots(
        nextSlots,
        soloState.trueOrder.map((c) => c.id)
      );
      setSoloState({ ...soloState, slots: nextSlots, step: 10, finished: true, evalResult: ev });
      api.submitArcadeScore(session?.displayName || 'Guest', 'blind_rank_solo', ev.score).catch(() => {});
    } else {
      setSoloState({ ...soloState, slots: nextSlots, step: nextStep });
    }
  }

  async function handleLeave() {
    if (isMultiplayer && session?.sessionToken) {
      const socket = getSocket(session.sessionToken);
      if (socket.connected) await emitWithAck(socket, 'leave_room', {}, 1500);
    }
    navigate('/special-games');
  }

  // Unified view variables
  const br = isMultiplayer ? roomState?.blindRank : null;
  if (isMultiplayer && !br) {
    return (
      <div className="container" style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center' }}>
        <div className="panel">
          <div style={{ fontWeight: 700 }}>{error || `Connecting to Blind 1–10 Room ${normalizedRoomId}...`}</div>
          <button type="button" className="btn btn-secondary" style={{ marginTop: 14 }} onClick={() => navigate('/')}>
            Return Home
          </button>
        </div>
      </div>
    );
  }
  if (!isMultiplayer && !soloState) {
    return <div className="container" style={{ padding: 40, textAlign: 'center' }}>Loading Blind 1–10 Ranking...</div>;
  }

  const category = isMultiplayer ? br.category : soloState.category;
  const isFinished = isMultiplayer ? br.status === 'finished' : soloState.finished;
  const myMpPlayer = isMultiplayer ? br.players.find((p) => p.id === session.sessionId) : null;
  const slots = isMultiplayer ? myMpPlayer?.slots || Array(10).fill(null) : soloState.slots;
  const currentCard = isMultiplayer ? br.currentCard : !soloState.finished ? soloState.sequence[soloState.step] : null;
  const currentStep = isMultiplayer ? br.currentStep : soloState.step;
  const trueOrder = isMultiplayer ? br.trueOrder : soloState.trueOrder;
  const activeSocket = isMultiplayer && session?.sessionToken ? getSocket(session.sessionToken) : null;

  const content = (
    <div>
      <div className="game-topbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-gold">📊 Blind 1–10 Rank {isMultiplayer ? `• ${normalizedRoomId}` : '• Solo vs AI Judge'}</span>
          <span className="badge badge-blue">Stat: {category.label}</span>
          <span className="badge badge-green">Locked: {currentStep} / 10</span>
        </div>
        {isMultiplayer ? (
          <button type="button" className="btn btn-danger" style={{ padding: '7px 12px', fontSize: '0.84rem' }} onClick={handleLeave}>
            <LogOut size={15} /> Leave
          </button>
        ) : (
          <Link to="/special-games" className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.84rem' }}>
            All Special Games
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>{error}</div>}

      {isMultiplayer && !isFinished && (
        <div className="opponents-row" style={{ marginBottom: 14 }}>
          {br.players.map((p) => (
            <div key={p.id} className="opponent-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{p.name}</strong>
                <span className={`badge ${p.completed ? 'badge-green' : 'badge-gold'}`}>
                  {p.completed ? 'Locked 10/10' : `${p.step}/10`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFinished ? (
        <div className="panel">
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <Trophy size={38} color="#f59e0b" />
            <h2 className="font-display" style={{ margin: '8px 0 6px' }}>
              AI Judge Final Evaluation ({category.label})
            </h2>
            <div className="alert alert-info" style={{ maxWidth: 640, margin: '0 auto 14px', textAlign: 'left' }}>
              <Bot size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              {isMultiplayer
                ? br.aiVerdict
                : `AI Judge scored your blind 1–10 ranking at ${soloState.evalResult.score}/100 accuracy points (${soloState.evalResult.exactMatches} exact rank hits)!`}
            </div>
            {!isMultiplayer && (
              <button type="button" className="btn btn-primary" onClick={() => startSoloGame(masterCards)}>
                <RotateCcw size={16} /> Play Again
              </button>
            )}
          </div>

          {isMultiplayer && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              {[...br.players].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).map((p, idx) => (
                <div key={p.id} className="hub-feed-row">
                  <span>#{idx + 1} <strong>{p.name}</strong> ({p.exactMatches} exact)</span>
                  <strong style={{ color: 'var(--accent-gold)' }}>{p.score} / 100 pts</strong>
                </div>
              ))}
            </div>
          )}

          <h3 className="font-display" style={{ margin: '0 0 10px' }}>True #1–#10 Order ({category.label})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {trueOrder.map((card, idx) => (
              <div key={card.id} className="hub-feed-row">
                <span><strong>#{idx + 1}</strong> {card.name} ({card.country})</span>
                <strong style={{ color: '#6ee7b7' }}>{formatStatValue(card.stats?.[category.key], category.key)}</strong>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18, alignItems: 'start' }}>
          <div>
            {currentCard ? (
              <>
                <h3 className="font-display" style={{ margin: '0 0 10px' }}>
                  Player #{currentStep + 1} of 10 — Rank by {category.label}
                </h3>
                <PlayerCard card={currentCard} variant="full" selectable={false} />
              </>
            ) : (
              <div className="panel" style={{ textAlign: 'center', padding: 28 }}>
                <Lock size={28} color="#10b981" />
                <h3 className="font-display" style={{ margin: '10px 0 4px' }}>All 10 Ranks Locked!</h3>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                  Waiting for remaining players to finish locking their 1–10 slots so the AI Judge can score everyone...
                </p>
              </div>
            )}
          </div>

          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h3 className="font-display" style={{ margin: '0 0 4px' }}>
              Lock Into Rank #1 (Highest) → #10 (Lowest)
            </h3>
            {slots.map((card, idx) => (
              <button
                key={idx}
                type="button"
                disabled={Boolean(card) || !currentCard || busy}
                className={`btn ${card ? 'btn-secondary' : 'btn-primary'}`}
                style={{ justifyContent: 'space-between', padding: '9px 12px', opacity: card ? 0.78 : 1 }}
                onClick={() => handleLockSlot(idx)}
              >
                <span>#{idx + 1} {idx === 0 ? '(Highest)' : idx === 9 ? '(Lowest)' : ''}</span>
                <span>{card ? `🔒 ${card.name}` : 'Lock Here →'}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (!isMultiplayer) {
    return <div className="container" style={{ maxWidth: 960, margin: '20px auto 48px' }}>{content}</div>;
  }

  return (
    <div className="container">
      <div className="layout-with-chat">
        {content}
        <RoomChat socket={activeSocket} session={session} messages={messages} />
      </div>
    </div>
  );
}
