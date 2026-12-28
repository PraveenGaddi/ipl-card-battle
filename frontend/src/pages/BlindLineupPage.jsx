import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, RotateCcw, Layers } from 'lucide-react';
import { api } from '../services/api.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { formatStatValue } from '../utils/constants.js';
import { shuffleCards } from '../utils/teenPatti.js';
import { useSpecialGameMusic } from '../hooks/useSpecialGameMusic.js';

const SLOTS = [
  { key: 'runs', label: 'Most ODI Runs' },
  { key: 'wickets', label: 'Most ODI Wickets' },
  { key: 'sixes', label: 'Most ODI Sixes' },
  { key: 'catches', label: 'Most Catches' },
  { key: 'economy', label: 'Best Economy (Lower Wins)', lowerWins: true },
];

export function BlindLineupPage() {
  useSpecialGameMusic();
  const [masterCards, setMasterCards] = useState([]);
  const [drawPool, setDrawPool] = useState([]);
  const [botPool, setBotPool] = useState([]);
  const [assigned, setAssigned] = useState({});
  const [step, setStep] = useState(0);

  function startDraft(cards) {
    const s = shuffleCards(cards);
    setDrawPool(s.slice(0, 5));
    setBotPool(s.slice(5, 10));
    setAssigned({});
    setStep(0);
  }

  useEffect(() => {
    api.getAllCards().then((res) => {
      if (res?.cards?.length) {
        setMasterCards(res.cards);
        startDraft(res.cards);
      }
    });
  }, []);

  if (drawPool.length < 5) {
    return <div className="container" style={{ padding: 40, textAlign: 'center' }}>Loading Blind 5-Card Lineup...</div>;
  }

  const draftComplete = step >= 5;
  const currentCard = drawPool[step];

  function assignSlot(slotKey) {
    if (draftComplete || assigned[slotKey]) return;
    setAssigned((prev) => ({ ...prev, [slotKey]: currentCard }));
    setStep((s) => s + 1);
  }

  // Score when draftComplete
  let myWins = 0;
  let botWins = 0;
  const comparisons = draftComplete
    ? SLOTS.map((slot, idx) => {
        const myC = assigned[slot.key];
        const botC = botPool[idx];
        const vMy = typeof myC?.stats?.[slot.key] === 'number' ? myC.stats[slot.key] : null;
        const vBot = typeof botC?.stats?.[slot.key] === 'number' ? botC.stats[slot.key] : null;
        let winner = 'Tie';
        if (vMy !== null && vBot === null) winner = 'You';
        else if (vMy === null && vBot !== null) winner = 'Bot';
        else if (vMy !== null && vBot !== null) {
          if (slot.lowerWins) {
            if (vMy < vBot) winner = 'You';
            else if (vBot < vMy) winner = 'Bot';
          } else {
            if (vMy > vBot) winner = 'You';
            else if (vBot > vMy) winner = 'Bot';
          }
        }
        if (winner === 'You') myWins += 1;
        if (winner === 'Bot') botWins += 1;
        return { slot, myC, botC, vMy, vBot, winner };
      })
    : [];

  return (
    <div className="container" style={{ maxWidth: 920, margin: '20px auto 48px' }}>
      <div className="game-topbar">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-blue"><Layers size={13} /> Blind 5-Card Lineup</span>
          <span className="badge badge-gold">Card {Math.min(step + 1, 5)} / 5</span>
        </div>
        <Link to="/special-games" className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.84rem' }}>
          All Special Games
        </Link>
      </div>

      {!draftComplete ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18, alignItems: 'start' }}>
          <div>
            <h3 className="font-display" style={{ margin: '0 0 10px' }}>Assign This Card to an Open Slot</h3>
            <PlayerCard card={currentCard} variant="full" selectable={false} />
          </div>
          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 className="font-display" style={{ margin: 0 }}>Your 5 Mystery Slots</h3>
            {SLOTS.map((slot) => {
              const taken = assigned[slot.key];
              return (
                <button
                  key={slot.key}
                  type="button"
                  disabled={Boolean(taken)}
                  className={`btn ${taken ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ justifyContent: 'space-between', opacity: taken ? 0.65 : 1 }}
                  onClick={() => assignSlot(slot.key)}
                >
                  <span>{slot.label}</span>
                  <span>{taken ? `${taken.name} (${formatStatValue(taken.stats?.[slot.key], slot.key)})` : 'Lock Here →'}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="panel">
          <div style={{ textAlign: 'center', marginBottom: 18 }}>
            <Trophy size={34} color="#f59e0b" />
            <h2 className="font-display" style={{ margin: '8px 0 4px' }}>
              {myWins > botWins ? `You Win ${myWins}–${botWins}!` : botWins > myWins ? `AI Bot Wins ${botWins}–${myWins}!` : `Draw ${myWins}–${botWins}!`}
            </h2>
            <button type="button" className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => startDraft(masterCards)}>
              <RotateCcw size={16} /> Draft Again
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {comparisons.map(({ slot, myC, botC, vMy, vBot, winner }) => (
              <div key={slot.key} className="hub-feed-row" style={{ flexWrap: 'wrap' }}>
                <strong style={{ minWidth: 160 }}>{slot.label}</strong>
                <span>You: <strong>{myC.name}</strong> ({formatStatValue(vMy, slot.key)})</span>
                <span>Bot: <strong>{botC.name}</strong> ({formatStatValue(vBot, slot.key)})</span>
                <span className={`badge ${winner === 'You' ? 'badge-green' : winner === 'Bot' ? 'badge-red' : 'badge-gold'}`}>
                  {winner}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
