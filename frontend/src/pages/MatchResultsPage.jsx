import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Trophy, Home, RotateCcw, Medal } from 'lucide-react';
import { emitWithAck, getSocket } from '../services/socket.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { CenturySticker } from '../components/CricketStickers.jsx';

function getOrdinal(n) {
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

export function MatchResultsPage({ session }) {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [snapshot, setSnapshot] = useState(location.state?.snapshot || null);

  useEffect(() => {
    if (snapshot || !session?.sessionToken) return;
    const socket = getSocket(session.sessionToken);
    emitWithAck(socket, 'request_state').then((res) => {
      if (res.ok && res.state) {
        setSnapshot(res.state);
      }
    });
  }, [snapshot, session]);

  const match = snapshot?.match;
  const rankedPlayers = match?.players
    ? [...match.players].sort((a, b) => {
        if (a.id === match.winnerId) return -1;
        if (b.id === match.winnerId) return 1;
        // Non-eliminated players rank above eliminated players, sorted by most cards
        if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
        if (!a.eliminated && !b.eliminated) {
          if (b.cardCount !== a.cardCount) return b.cardCount - a.cardCount;
          if (b.roundsWon !== a.roundsWon) return b.roundsWon - a.roundsWon;
          return b.cardsCollected - a.cardsCollected;
        }
        // Among eliminated players: later elimination = higher rank
        const eA = a.eliminationOrder || 999;
        const eB = b.eliminationOrder || 999;
        if (eB !== eA) return eB - eA;
        if (b.cardsCollected !== a.cardsCollected) return b.cardsCollected - a.cardsCollected;
        return b.roundsWon - a.roundsWon;
      })
    : [];

  const winner = rankedPlayers[0];
  const runnerUp = rankedPlayers[1];

  return (
    <div className="container" style={{ maxWidth: 860, margin: '32px auto' }}>
      <div
        className="panel"
        style={{
          textAlign: 'center',
          background: 'linear-gradient(155deg, rgba(22, 33, 58, 0.94), rgba(11, 17, 30, 0.96))',
        }}
      >
        <div className="confetti-burst" aria-hidden="true">
          <span className="confetti-dot" style={{ background: '#f59e0b' }} />
          <span className="confetti-dot" style={{ background: '#38bdf8' }} />
          <span className="confetti-dot" style={{ background: '#10b981' }} />
          <span className="confetti-dot" style={{ background: '#a855f7' }} />
          <span className="confetti-dot" style={{ background: '#ef4444' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, marginBottom: 14 }}>
          <CenturySticker label="Champion!" />
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.2)',
              color: '#fcd34d',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Trophy size={34} />
          </div>
        </div>

        <span className="badge badge-gold">Final Match Standings • Room {roomId}</span>
        <h1 className="font-display" style={{ fontSize: '2.5rem', margin: '10px 0 6px' }}>
          {winner ? `${winner.name} is the Champion!` : 'Match Finished'}
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          {runnerUp ? `Runner-Up: ${runnerUp.name} • ` : ''}
          {match ? `Completed in ${match.totalRoundsPlayed} rounds` : ''}
          {match?.finishReason === 'max_rounds' && match?.maxRounds
            ? ` (${match.maxRounds}-round limit reached — ranked by most cards)`
            : ''}
        </p>

        {rankedPlayers.length > 0 && (
          <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 26 }}>
            {rankedPlayers.map((p, index) => {
              const rank = index + 1;
              const isChamp = rank === 1;
              const isRunner = rank === 2;

              return (
                <div
                  key={p.id}
                  className={`result-rank-row ${isChamp ? 'rank-champ' : isRunner ? 'rank-runner' : ''}`}
                >
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span
                        className={`badge ${
                          isChamp ? 'badge-gold' : isRunner ? 'badge-blue' : 'badge-red'
                        }`}
                      >
                        <Medal size={12} />
                        {isChamp ? '#1 Final Winner' : isRunner ? '#2 Runner-Up' : `#${rank} Rank`}
                      </span>
                      <strong style={{ fontSize: '1.1rem' }}>{p.name}</strong>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                      <span>
                        Rounds Won: <strong style={{ color: 'var(--text-primary)' }}>{p.roundsWon}</strong>
                      </span>
                      <span>
                        Cards Collected: <strong style={{ color: 'var(--text-primary)' }}>{p.cardsCollected}</strong>
                      </span>
                      {p.eliminationOrder ? (
                        <span>
                          Eliminated: <strong style={{ color: '#fca5a5' }}>{getOrdinal(p.eliminationOrder)}</strong>
                        </span>
                      ) : (
                        <span>
                          Final Deck: <strong style={{ color: '#6ee7b7' }}>{p.cardCount} cards</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    {p.topCard ? (
                      <div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>
                          TOP WINNING CARD
                        </div>
                        <PlayerCard card={p.topCard} variant="preview" />
                      </div>
                    ) : (
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-muted)',
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: '1px dashed var(--border-subtle)',
                          textAlign: 'center',
                        }}
                      >
                        No rounds won
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="cta-row" style={{ justifyContent: 'center' }}>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/create')}>
            <RotateCcw size={18} />
            Play New Match
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
            <Home size={18} />
            Return Home
          </button>
        </div>
      </div>
    </div>
  );
}
