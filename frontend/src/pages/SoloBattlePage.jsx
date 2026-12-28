import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swords, Trophy, RotateCcw, Bot } from 'lucide-react';
import { api } from '../services/api.js';
import { PlayerCard, HiddenCardBack } from '../components/PlayerCard.jsx';
import { ATTRIBUTES, ATTRIBUTE_LABELS, formatStatValue } from '../utils/constants.js';
import { shuffleCards } from '../utils/teenPatti.js';
import { useSpecialGameMusic } from '../hooks/useSpecialGameMusic.js';

function parseBestBowling(val) {
  if (typeof val !== 'string' || !val.includes('/')) return null;
  const [w, r] = val.split('/').map(Number);
  return Number.isFinite(w) && Number.isFinite(r) ? w * 1000 - r : null;
}

function compareStat(valA, valB, attrKey) {
  const numA = attrKey === 'bestBowling' ? parseBestBowling(valA) : typeof valA === 'number' ? valA : null;
  const numB = attrKey === 'bestBowling' ? parseBestBowling(valB) : typeof valB === 'number' ? valB : null;
  if (numA === null && numB === null) return 0;
  if (numA === null) return -1;
  if (numB === null) return 1;
  if (attrKey === 'economy') return numB - numA; // lower wins
  return numA - numB;
}

function pickBotAttribute(card, difficulty) {
  const scored = ATTRIBUTES.map((a) => {
    const v = card.stats?.[a.key];
    let score = 0;
    if (a.key === 'economy') score = typeof v === 'number' ? Math.max(0, 10 - v) * 15 : -10;
    else if (a.key === 'bestBowling') score = (parseBestBowling(v) || 0) / 50;
    else if (typeof v === 'number') {
      if (a.key === 'runs') score = v / 150;
      else if (a.key === 'wickets') score = v / 3;
      else if (a.key === 'matches') score = v / 4;
      else if (a.key === 'centuries') score = v * 3;
      else score = v;
    }
    return { key: a.key, score };
  }).sort((a, b) => b.score - a.score);

  if (difficulty === 'Rookie') return ATTRIBUTES[Math.floor(Math.random() * ATTRIBUTES.length)].key;
  if (difficulty === 'Pro') return scored[Math.floor(Math.random() * 3)].key;
  return scored[0].key;
}

export function SoloBattlePage() {
  useSpecialGameMusic();
  const [masterCards, setMasterCards] = useState([]);
  const [difficulty, setDifficulty] = useState('Pro');
  const [myDeck, setMyDeck] = useState([]);
  const [botDeck, setBotDeck] = useState([]);
  const [pot, setPot] = useState([]);
  const [turn, setTurn] = useState('you'); // 'you' | 'bot'
  const [mySwap, setMySwap] = useState(1);
  const [myCounter, setMyCounter] = useState(1);
  const [lastRound, setLastRound] = useState(null);
  const [roundNum, setRoundNum] = useState(1);

  function startMatch(cards, diff = difficulty) {
    const shuffled = shuffleCards(cards);
    setMyDeck(shuffled.slice(0, 10));
    setBotDeck(shuffled.slice(10, 20));
    setPot([]);
    setTurn('you');
    setMySwap(1);
    setMyCounter(1);
    setLastRound(null);
    setRoundNum(1);
    setDifficulty(diff);
  }

  useEffect(() => {
    api.getAllCards().then((res) => {
      if (res?.cards?.length) {
        setMasterCards(res.cards);
        startMatch(res.cards, 'Pro');
      }
    });
  }, []);

  const isFinished = masterCards.length > 0 && (myDeck.length === 0 || botDeck.length === 0);

  function resolveRound(attrKey, customMyDeck = myDeck, customBotDeck = botDeck) {
    if (customMyDeck.length === 0 || customBotDeck.length === 0) return;
    const myCard = customMyDeck[0];
    const botCard = customBotDeck[0];
    const restMy = customMyDeck.slice(1);
    const restBot = customBotDeck.slice(1);
    const roundCards = [...pot, myCard, botCard];

    const cmp = compareStat(myCard.stats?.[attrKey], botCard.stats?.[attrKey], attrKey);
    if (cmp > 0) {
      setMyDeck([...restMy, ...roundCards]);
      setBotDeck(restBot);
      setPot([]);
      setTurn('you');
      setLastRound({ attrKey, myCard, botCard, winner: 'You', count: roundCards.length });
    } else if (cmp < 0) {
      setMyDeck(restMy);
      setBotDeck([...restBot, ...roundCards]);
      setPot([]);
      setTurn('bot');
      setLastRound({ attrKey, myCard, botCard, winner: `${difficulty} Bot`, count: roundCards.length });
    } else {
      setMyDeck(restMy);
      setBotDeck(restBot);
      setPot(roundCards);
      setLastRound({ attrKey, myCard, botCard, winner: 'Tie', count: roundCards.length });
    }
    setRoundNum((r) => r + 1);
  }

  function handleSwap() {
    if (mySwap <= 0 || myDeck.length < 2) return;
    setMySwap(0);
    setMyDeck((prev) => [...prev.slice(1), prev[0]]);
  }

  function handleBotPlay() {
    if (isFinished || botDeck.length === 0) return;
    const chosen = pickBotAttribute(botDeck[0], difficulty);
    resolveRound(chosen);
  }

  return (
    <div className="container" style={{ maxWidth: 960, margin: '20px auto 48px' }}>
      <div className="game-topbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-blue"><Bot size={13} /> Solo vs {difficulty} AI</span>
          <span className="badge badge-gold">Round #{roundNum}</span>
          <span className="badge badge-green">You: {myDeck.length} | Bot: {botDeck.length}</span>
          {pot.length > 0 && <span className="badge badge-red">Tie Pot: {pot.length}</span>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['Rookie', 'Pro', 'Legend'].map((d) => (
            <button
              key={d}
              type="button"
              className={`btn ${difficulty === d ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 10px', fontSize: '0.78rem' }}
              onClick={() => startMatch(masterCards, d)}
            >
              {d}
            </button>
          ))}
          <Link to="/special-games" className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.78rem' }}>
            Back
          </Link>
        </div>
      </div>

      {isFinished ? (
        <div className="panel" style={{ textAlign: 'center', padding: 32 }}>
          <Trophy size={40} color="#f59e0b" />
          <h1 className="font-display" style={{ margin: '10px 0 6px' }}>
            {myDeck.length > 0 ? 'You Defeated the AI Bot!' : `${difficulty} AI Bot Wins!`}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Completed in {roundNum - 1} rounds.</p>
          <button type="button" className="btn btn-primary" onClick={() => startMatch(masterCards, difficulty)}>
            <RotateCcw size={16} /> Rematch
          </button>
        </div>
      ) : (
        <>
          <div className="arena-center">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  {turn === 'you' ? (
                    <span style={{ color: 'var(--accent-gold)' }}>Your Turn! Pick any stat from your top card below.</span>
                  ) : (
                    <span>AI Bot&apos;s Turn! Click to see the Bot&apos;s attribute call (or counter it!).</span>
                  )}
                </div>
                {lastRound && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Last Round ({ATTRIBUTE_LABELS[lastRound.attrKey]}): <strong>{lastRound.myCard.name}</strong> (
                    {formatStatValue(lastRound.myCard.stats?.[lastRound.attrKey], lastRound.attrKey)}) vs{' '}
                    <strong>{lastRound.botCard.name}</strong> (
                    {formatStatValue(lastRound.botCard.stats?.[lastRound.attrKey], lastRound.attrKey)}) →{' '}
                    <strong style={{ color: lastRound.winner === 'You' ? '#6ee7b7' : '#fcd34d' }}>
                      {lastRound.winner === 'Tie' ? 'Tie!' : `${lastRound.winner} won ${lastRound.count} cards`}
                    </strong>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {mySwap > 0 && myDeck.length >= 2 && (
                  <button type="button" className="btn btn-secondary" onClick={handleSwap}>
                    🔄 Swap Top Card (1-Time)
                  </button>
                )}
                {turn === 'bot' && (
                  <button type="button" className="btn btn-primary" onClick={handleBotPlay}>
                    <Swords size={16} /> Bot Plays Turn
                  </button>
                )}
                {turn === 'bot' && myCounter > 0 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ borderColor: 'rgba(245, 158, 11, 0.5)' }}
                    onClick={() => {
                      setMyCounter(0);
                      setTurn('you');
                    }}
                  >
                    ⚡ Counter Steal Turn (1-Time)
                  </button>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18, alignItems: 'start' }}>
            <div>
              <h3 className="font-display" style={{ margin: '0 0 10px' }}>Your Top Card ({myDeck.length} left)</h3>
              <PlayerCard
                card={myDeck[0]}
                variant="full"
                selectable={turn === 'you'}
                onSelectAttribute={(attr) => resolveRound(attr)}
              />
            </div>
            <div>
              <h3 className="font-display" style={{ margin: '0 0 10px' }}>{difficulty} AI Bot ({botDeck.length} left)</h3>
              <HiddenCardBack label={`${difficulty} Bot Deck`} count={botDeck.length} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
