import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, Flame, RotateCcw } from 'lucide-react';
import { api } from '../services/api.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { ATTRIBUTES, formatStatValue } from '../utils/constants.js';
import { shuffleCards } from '../utils/teenPatti.js';

const BEST_KEY = 'ccb_higher_lower_best';
const NUMERIC_ATTRS = ATTRIBUTES.filter((a) => a.key !== 'bestBowling');

export function HigherLowerPage() {
  const [deck, setDeck] = useState([]);
  const [idx, setIdx] = useState(0);
  const [attr, setAttr] = useState(NUMERIC_ATTRS[1]); // runs
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const [gameOver, setGameOver] = useState(false);
  const [feedback, setFeedback] = useState('');

  function pickAttrForPair(c1, c2) {
    const valid = NUMERIC_ATTRS.filter(
      (a) => typeof c1?.stats?.[a.key] === 'number' && typeof c2?.stats?.[a.key] === 'number'
    );
    return valid[Math.floor(Math.random() * valid.length)] || NUMERIC_ATTRS[0];
  }

  function startNew(cards) {
    const s = shuffleCards(cards);
    setDeck(s);
    setIdx(0);
    setStreak(0);
    setGameOver(false);
    setFeedback('');
    if (s.length >= 2) setAttr(pickAttrForPair(s[0], s[1]));
  }

  useEffect(() => {
    api.getAllCards().then((res) => {
      if (res?.cards?.length) startNew(res.cards);
    });
  }, []);

  if (deck.length < 2) {
    return <div className="container" style={{ padding: 40, textAlign: 'center' }}>Loading Higher or Lower...</div>;
  }

  const leftCard = deck[idx % deck.length];
  const rightCard = deck[(idx + 1) % deck.length];

  function handleGuess(choice) {
    if (gameOver) return;
    const v1 = leftCard.stats?.[attr.key] ?? 0;
    const v2 = rightCard.stats?.[attr.key] ?? 0;
    const isHigher = v2 >= v1;
    const isLower = v2 <= v1;
    const correct = choice === 'higher' ? isHigher : isLower;

    if (correct) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > best) {
        setBest(nextStreak);
        localStorage.setItem(BEST_KEY, String(nextStreak));
      }
      setFeedback(`Correct! ${rightCard.name} has ${formatStatValue(v2, attr.key)} ${attr.label}.`);
      const nextIdx = idx + 1;
      const nextRight = deck[(nextIdx + 1) % deck.length];
      setIdx(nextIdx);
      setAttr(pickAttrForPair(rightCard, nextRight));
    } else {
      setGameOver(true);
      setFeedback(`Wrong! ${rightCard.name} had ${formatStatValue(v2, attr.key)} ${attr.label} (vs ${formatStatValue(v1, attr.key)}).`);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 880, margin: '20px auto 48px' }}>
      <div className="game-topbar">
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-green"><Flame size={13} /> Streak: {streak}</span>
          <span className="badge badge-gold">Best: {best}</span>
        </div>
        <Link to="/special-games" className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.84rem' }}>
          All Special Games
        </Link>
      </div>

      <div className="arena-center" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '0.82rem', color: 'var(--accent-gold)', fontWeight: 700, textTransform: 'uppercase' }}>
          Comparing: {attr.label} {attr.lowerWins ? '(Lower is better in cricket, but guess numerical Higher/Lower!)' : ''}
        </div>
        <h2 className="font-display" style={{ margin: '6px 0 10px' }}>
          Does {rightCard.name} have HIGHER or LOWER {attr.label} than {leftCard.name}?
        </h2>
        {feedback && <div style={{ color: gameOver ? '#fca5a5' : '#6ee7b7', fontWeight: 600, marginBottom: 10 }}>{feedback}</div>}

        {gameOver ? (
          <button type="button" className="btn btn-primary" onClick={() => startNew(deck)}>
            <RotateCcw size={16} /> Play Again
          </button>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => handleGuess('higher')}>
              <ArrowUp size={18} /> Higher ({'>='} {formatStatValue(leftCard.stats?.[attr.key], attr.key)})
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => handleGuess('lower')}>
              <ArrowDown size={18} /> Lower ({'<='} {formatStatValue(leftCard.stats?.[attr.key], attr.key)})
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        <div>
          <div className="badge badge-blue" style={{ marginBottom: 8 }}>
            Known: {formatStatValue(leftCard.stats?.[attr.key], attr.key)} {attr.label}
          </div>
          <PlayerCard card={leftCard} variant="revealed" highlightedAttribute={attr.key} />
        </div>
        <div>
          <div className="badge badge-gold" style={{ marginBottom: 8 }}>
            Challenger: {gameOver ? formatStatValue(rightCard.stats?.[attr.key], attr.key) : '???'} {attr.label}
          </div>
          <PlayerCard card={rightCard} variant="revealed" highlightedAttribute={gameOver ? attr.key : null} />
        </div>
      </div>
    </div>
  );
}
