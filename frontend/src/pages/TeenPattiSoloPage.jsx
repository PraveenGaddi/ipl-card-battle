import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, XCircle, Sparkles, Trophy, RotateCcw, ArrowRight, Layers } from 'lucide-react';
import { api } from '../services/api.js';
import { PlayerCard, HiddenCardBack } from '../components/PlayerCard.jsx';
import { isValidShowTrio, scoreHandForRunnerUp, shuffleCards } from '../utils/teenPatti.js';
import { useSpecialGameMusic } from '../hooks/useSpecialGameMusic.js';

const MAX_ROUNDS = 5;

function dealSoloRound(players, masterCards) {
  const deck = shuffleCards(masterCards);
  let idx = 0;
  const updated = players.map((p) => {
    const cards = deck.slice(idx, idx + 3);
    idx += 3;
    return { ...p, cards, drawnCard: null, lastAction: 'Ready' };
  });
  return {
    players: updated,
    drawPile: deck.slice(idx, deck.length - 1),
    discardPile: [deck[deck.length - 1]],
  };
}

export function TeenPattiSoloPage({ session }) {
  useSpecialGameMusic();
  const [masterCards, setMasterCards] = useState([]);
  const [players, setPlayers] = useState([]);
  const [drawPile, setDrawPile] = useState([]);
  const [discardPile, setDiscardPile] = useState([]);
  const [roundNumber, setRoundNumber] = useState(1);
  const [turnIdx, setTurnIdx] = useState(0);
  const [status, setStatus] = useState('loading'); // 'loading' | 'playing' | 'show_pending' | 'round_finished' | 'match_finished'
  const [pendingShow, setPendingShow] = useState(null);
  const [roundResult, setRoundResult] = useState(null);
  const [banner, setBanner] = useState('');

  function startNewMatch(cards) {
    const base = [
      { id: 'you', name: session?.displayName || 'You', isBot: false, points: 0 },
      { id: 'bot1', name: 'Virat Bot', isBot: true, points: 0 },
      { id: 'bot2', name: 'MSD Bot', isBot: true, points: 0 },
      { id: 'bot3', name: 'Bumrah Bot', isBot: true, points: 0 },
    ];
    const dealt = dealSoloRound(base, cards);
    setPlayers(dealt.players);
    setDrawPile(dealt.drawPile);
    setDiscardPile(dealt.discardPile);
    setRoundNumber(1);
    setTurnIdx(0);
    setPendingShow(null);
    setRoundResult(null);
    setBanner('');
    setStatus('playing');
  }

  useEffect(() => {
    api.getAllCards().then((res) => {
      if (res?.cards?.length) {
        setMasterCards(res.cards);
        startNewMatch(res.cards);
      }
    });
  }, []);

  function completeShow(callerIdx, approvedBy) {
    const caller = players[callerIdx];
    const others = players
      .filter((_, i) => i !== callerIdx)
      .map((p) => ({ p, score: scoreHandForRunnerUp(p.cards) }))
      .sort((a, b) => b.score - a.score);
    const runnerUpId = others[0]?.p?.id || null;

    const nextPlayers = players.map((p) => {
      if (p.id === caller.id) return { ...p, points: p.points + 100 };
      if (p.id === runnerUpId) return { ...p, points: p.points + 50 };
      return p;
    });

    setPlayers(nextPlayers);
    setPendingShow(null);
    setRoundResult({
      roundNumber,
      winnerName: caller.name,
      runnerUpName: others[0]?.p?.name || null,
      approvedBy,
    });
    setStatus(roundNumber >= MAX_ROUNDS ? 'match_finished' : 'round_finished');
  }

  // Bot turn automation
  useEffect(() => {
    if (status !== 'playing' || players.length === 0) return undefined;
    const current = players[turnIdx];
    if (!current || !current.isBot) return undefined;

    const t = setTimeout(() => {
      if (isValidShowTrio(current.cards)) {
        setPendingShow({
          callerIdx: turnIdx,
          callerName: current.name,
          cards: current.cards,
          isRuleValid: true,
        });
        setStatus('show_pending');
        return;
      }

      // Bot draws 1 card and swaps toward a dominant country
      let nextDraw = [...drawPile];
      let nextDiscard = [...discardPile];
      if (nextDraw.length === 0 && nextDiscard.length > 1) {
        const top = nextDiscard.pop();
        nextDraw = shuffleCards(nextDiscard);
        nextDiscard = [top];
      }
      const drawn = nextDraw.pop();
      if (!drawn) return;

      const four = [...current.cards, drawn];
      // Pick the 3-card subset with the highest scoreHandForRunnerUp
      let bestThree = current.cards;
      let bestRemoved = drawn;
      let bestScore = -1;
      for (let drop = 0; drop < 4; drop += 1) {
        const three = four.filter((_, idx) => idx !== drop);
        const s = scoreHandForRunnerUp(three);
        if (s > bestScore) {
          bestScore = s;
          bestThree = three;
          bestRemoved = four[drop];
        }
      }

      nextDiscard.push(bestRemoved);
      const nextPlayers = players.map((p, i) =>
        i === turnIdx ? { ...p, cards: bestThree, lastAction: 'Drew & Swapped' } : p
      );
      setDrawPile(nextDraw);
      setDiscardPile(nextDiscard);
      setPlayers(nextPlayers);
      setTurnIdx((turnIdx + 1) % players.length);
    }, 650);

    return () => clearTimeout(t);
  }, [status, turnIdx, players, drawPile, discardPile]);

  function handleDraw(fromDiscard) {
    if (status !== 'playing' || turnIdx !== 0 || players[0]?.drawnCard) return;
    let nextDraw = [...drawPile];
    let nextDiscard = [...discardPile];
    let drawn = null;
    if (fromDiscard) {
      drawn = nextDiscard.pop();
    } else {
      if (nextDraw.length === 0 && nextDiscard.length > 1) {
        const top = nextDiscard.pop();
        nextDraw = shuffleCards(nextDiscard);
        nextDiscard = [top];
      }
      drawn = nextDraw.pop();
    }
    if (!drawn) return;
    setDrawPile(nextDraw);
    setDiscardPile(nextDiscard);
    setPlayers((prev) => prev.map((p, i) => (i === 0 ? { ...p, drawnCard: drawn } : p)));
  }

  function handleDiscard(cardIndex) {
    const me = players[0];
    if (!me?.drawnCard) return;
    let removed = me.drawnCard;
    let nextCards = [...me.cards];
    if (cardIndex >= 0 && cardIndex <= 2) {
      removed = me.cards[cardIndex];
      nextCards[cardIndex] = me.drawnCard;
    }
    setDiscardPile((prev) => [...prev, removed]);
    setPlayers((prev) =>
      prev.map((p, i) => (i === 0 ? { ...p, cards: nextCards, drawnCard: null, lastAction: 'Discarded' } : p))
    );
    setTurnIdx(1);
  }

  function handleUserShow() {
    if (status !== 'playing' || turnIdx !== 0 || players[0]?.drawnCard) return;
    const valid = isValidShowTrio(players[0].cards);
    if (valid) {
      completeShow(0, 'Virat Bot');
      setBanner('SHOW Approved! You earned +100 points (2nd place +50 pts).');
    } else {
      setPlayers((prev) =>
        prev.map((p, i) => (i === 0 ? { ...p, points: p.points - 50, lastAction: 'Show Rejected (-50)' } : p))
      );
      setBanner('Show Rejected by Bots! You need 1 Batter + 1 All-rounder + 1 Bowler from the SAME team. (-50 pts)');
      setTurnIdx(1);
    }
  }

  function handleNextRound() {
    const dealt = dealSoloRound(players, masterCards);
    setPlayers(dealt.players);
    setDrawPile(dealt.drawPile);
    setDiscardPile(dealt.discardPile);
    setRoundNumber((r) => r + 1);
    setTurnIdx(roundNumber % players.length);
    setRoundResult(null);
    setBanner('');
    setStatus('playing');
  }

  if (status === 'loading') {
    return <div className="container" style={{ padding: 40, textAlign: 'center' }}>Loading Cricket Teen Patti...</div>;
  }

  const me = players[0];
  const bots = players.slice(1);
  const topDiscard = discardPile[discardPile.length - 1] || null;
  const myValidShow = isValidShowTrio(me?.cards || []);
  const isMyTurn = status === 'playing' && turnIdx === 0;

  return (
    <div className="container" style={{ maxWidth: 960, margin: '20px auto 48px' }}>
      <div className="game-topbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-gold">🃏 Teen Patti Solo (5 Rounds)</span>
          <span className="badge badge-blue">Round {roundNumber} / {MAX_ROUNDS}</span>
          <span className="badge badge-green">Your Score: {me?.points ?? 0} pts</span>
          <span className="badge badge-gold">Deck: {drawPile.length}</span>
        </div>
        <Link to="/special-games" className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.84rem' }}>
          All Special Games
        </Link>
      </div>

      {banner && <div className="alert alert-info" style={{ marginBottom: 12 }}>{banner}</div>}

      <div className="opponents-row">
        {bots.map((bot, idx) => (
          <div key={bot.id} className={`opponent-panel ${status === 'playing' && turnIdx === idx + 1 ? 'active-turn' : ''}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong>{bot.name}</strong>
              <span className="badge badge-gold">{bot.points} pts</span>
            </div>
            {bot.lastAction && <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{bot.lastAction}</div>}
            <HiddenCardBack label="3 Cards" />
          </div>
        ))}
      </div>

      <div className="arena-center">
        {status === 'match_finished' ? (
          <div style={{ textAlign: 'center' }}>
            <Trophy size={38} color="#f59e0b" />
            <h2 className="font-display" style={{ margin: '8px 0' }}>
              5-Round Final Results!
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 380, margin: '0 auto 14px' }}>
              {[...players].sort((a, b) => b.points - a.points).map((p, i) => (
                <div key={p.id} className="hub-feed-row">
                  <span>#{i + 1} <strong>{p.name}</strong></span>
                  <strong style={{ color: p.points >= 0 ? '#6ee7b7' : '#fca5a5' }}>{p.points} pts</strong>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-primary" onClick={() => startNewMatch(masterCards)}>
              <RotateCcw size={16} /> Play 5 Rounds Again
            </button>
          </div>
        ) : status === 'show_pending' && pendingShow ? (
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div>
                <span className="badge badge-gold">BOT CALLED SHOW!</span>
                <h3 className="font-display" style={{ margin: '6px 0 2px' }}>
                  {pendingShow.callerName} claims 1 Batter + 1 All-rounder + 1 Bowler (Same Team)
                </h3>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }} onClick={() => completeShow(pendingShow.callerIdx, me.name)}>
                  <CheckCircle size={16} /> Approve Show
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setPlayers((prev) =>
                      prev.map((p, i) => (i === pendingShow.callerIdx ? { ...p, points: p.points - 50 } : p))
                    );
                    setPendingShow(null);
                    setStatus('playing');
                    setTurnIdx((pendingShow.callerIdx + 1) % players.length);
                  }}
                >
                  <XCircle size={16} /> Reject (-50 pts)
                </button>
              </div>
            </div>
            <div className="revealed-grid">
              {pendingShow.cards.map((c) => <PlayerCard key={c.id} card={c} variant="preview" selectable={false} />)}
            </div>
          </div>
        ) : status === 'round_finished' && roundResult ? (
          <div style={{ textAlign: 'center' }}>
            <h2 className="font-display" style={{ margin: '0 0 4px' }}>
              Round #{roundResult.roundNumber}: {roundResult.winnerName} (+100 pts) • 2nd: {roundResult.runnerUpName} (+50 pts)
            </h2>
            <button type="button" className="btn btn-primary" style={{ marginTop: 10 }} onClick={handleNextRound}>
              Start Round {roundNumber + 1} of {MAX_ROUNDS} <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>
              {isMyTurn ? (
                <span style={{ color: 'var(--accent-gold)' }}>
                  {me?.drawnCard ? 'Pick a card below to discard.' : 'Your Turn! Draw a card or hit SHOW!'}
                </span>
              ) : (
                <span>{players[turnIdx]?.name} is playing...</span>
              )}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Rule: 1 Batter + 1 All-rounder + 1 Bowler from the SAME Country → Hit SHOW (+100 pts 1st, +50 pts 2nd, -50 pts if rejected)
            </div>
            {isMyTurn && !me?.drawnCard && (
              <div className="cta-row" style={{ marginTop: 12 }}>
                <button type="button" className="btn btn-primary" onClick={() => handleDraw(false)}>
                  <Layers size={16} /> Draw from Deck
                </button>
                {topDiscard && (
                  <button type="button" className="btn btn-secondary" onClick={() => handleDraw(true)}>
                    Pick Discard: {topDiscard.name} ({topDiscard.country})
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ background: myValidShow ? 'linear-gradient(135deg, #10b981, #059669)' : undefined }}
                  onClick={handleUserShow}
                >
                  <Sparkles size={16} /> {myValidShow ? 'SHOW! (Trio Ready!)' : 'SHOW! (Bluff)'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {me?.drawnCard && (
        <div className="panel" style={{ marginBottom: 16, borderColor: 'rgba(245, 158, 11, 0.5)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <strong style={{ color: 'var(--accent-gold)', fontSize: '0.9rem' }}>Drawn Card — Swap below or discard:</strong>
            <button type="button" className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => handleDiscard(3)}>
              Discard Drawn
            </button>
          </div>
          <PlayerCard card={me.drawnCard} variant="preview" selectable={false} />
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <h3 className="font-display" style={{ margin: 0 }}>Your 3-Card Hand</h3>
        <span className={`badge ${myValidShow ? 'badge-green' : 'badge-blue'}`} style={{ whiteSpace: 'normal', textAlign: 'left' }}>
          {myValidShow ? '✓ Trio Ready! Hit SHOW' : 'Goal: 1 Bat + 1 AR + 1 Bowl (Same Team)'}
        </span>
      </div>
      <div className="revealed-grid">
        {(me?.cards || []).map((c, idx) => (
          <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <PlayerCard card={c} variant="preview" selectable={false} />
            {me?.drawnCard && isMyTurn && (
              <button type="button" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 10px' }} onClick={() => handleDiscard(idx)}>
                Swap &amp; Discard {c.name}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
