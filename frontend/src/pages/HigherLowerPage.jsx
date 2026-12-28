import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowDown, Flame, RotateCcw, HelpCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { ATTRIBUTES, formatStatValue } from '../utils/constants.js';
import { shuffleCards } from '../utils/teenPatti.js';
import { useSpecialGameMusic } from '../hooks/useSpecialGameMusic.js';

const BEST_KEY = 'ccb_higher_lower_best';
const BATTING_KEYS = new Set(['runs', 'highestScore', 'batAvg', 'centuries', 'halfCenturies', 'fours', 'sixes']);
const BOWLING_KEYS = new Set(['wickets', 'economy', 'fiveWickets']);
const SHARED_KEYS = new Set(['matches', 'catches']);

function isBatter(role = '') {
  return role === 'Batter' || role === 'Wicketkeeper-Batter' || role === 'Wicketkeeper';
}

function pickFairMatch(anchorCard, pool) {
  // Prefer a challenger with a comparable role so duels are genuinely interesting
  const sameRolePool = pool.filter(
    (c) => c.id !== anchorCard.id && (c.role === anchorCard.role || (isBatter(c.role) && isBatter(anchorCard.role)))
  );
  const candidatePool = sameRolePool.length > 0 ? sameRolePool : pool.filter((c) => c.id !== anchorCard.id);
  const challenger = candidatePool[Math.floor(Math.random() * candidatePool.length)];

  const bothBatters = isBatter(anchorCard.role) && isBatter(challenger.role);
  const bothBowlers = anchorCard.role === 'Bowler' && challenger.role === 'Bowler';

  const validAttrs = ATTRIBUTES.filter((a) => {
    if (a.key === 'bestBowling') return false;
    const v1 = anchorCard?.stats?.[a.key];
    const v2 = challenger?.stats?.[a.key];
    if (typeof v1 !== 'number' || typeof v2 !== 'number') return false;
    if (bothBatters) return BATTING_KEYS.has(a.key) || SHARED_KEYS.has(a.key);
    if (bothBowlers) return BOWLING_KEYS.has(a.key) || SHARED_KEYS.has(a.key);
    return SHARED_KEYS.has(a.key) || (v1 > 0 && v2 > 0);
  });

  const chosenAttr = validAttrs[Math.floor(Math.random() * validAttrs.length)] || ATTRIBUTES[0];
  return { challenger, attr: chosenAttr };
}

export function HigherLowerPage({ session }) {
  useSpecialGameMusic();
  const [masterCards, setMasterCards] = useState([]);
  const [leftCard, setLeftCard] = useState(null);
  const [rightCard, setRightCard] = useState(null);
  const [attr, setAttr] = useState(ATTRIBUTES[1]);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const [gameOver, setGameOver] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [revealedStat, setRevealedStat] = useState(false);

  function startNew(cards) {
    const s = shuffleCards(cards);
    if (s.length < 2) return;
    const first = s[0];
    const { challenger, attr: nextAttr } = pickFairMatch(first, s);
    setLeftCard(first);
    setRightCard(challenger);
    setAttr(nextAttr);
    setStreak(0);
    setGameOver(false);
    setRevealedStat(false);
    setFeedback('');
  }

  useEffect(() => {
    api.getAllCards().then((res) => {
      if (res?.cards?.length) {
        setMasterCards(res.cards);
        startNew(res.cards);
      }
    });
  }, []);

  if (!leftCard || !rightCard) {
    return <div className="container" style={{ padding: 40, textAlign: 'center' }}>Loading Higher or Lower...</div>;
  }

  function handleGuess(choice) {
    if (gameOver || revealedStat) return;
    const v1 = leftCard.stats?.[attr.key] ?? 0;
    const v2 = rightCard.stats?.[attr.key] ?? 0;
    const isHigher = v2 >= v1;
    const isLower = v2 <= v1;
    const correct = choice === 'higher' ? isHigher : isLower;

    setRevealedStat(true);

    if (correct) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > best) {
        setBest(nextStreak);
        localStorage.setItem(BEST_KEY, String(nextStreak));
      }
      setFeedback(`Correct! ${rightCard.name} has ${formatStatValue(v2, attr.key)} ${attr.label}.`);
      setTimeout(() => {
        const { challenger, attr: nextAttr } = pickFairMatch(rightCard, masterCards);
        setLeftCard(rightCard);
        setRightCard(challenger);
        setAttr(nextAttr);
        setRevealedStat(false);
      }, 1200);
    } else {
      setGameOver(true);
      setFeedback(
        `Wrong! ${rightCard.name} had ${formatStatValue(v2, attr.key)} ${attr.label} (vs ${formatStatValue(v1, attr.key)}).`
      );
      if (streak > 0) {
        api.submitArcadeScore(session?.displayName || 'Guest', 'higher_lower', streak).catch(() => {});
      }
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
          Comparing: {attr.label} {attr.lowerWins ? '(Guess numerical Higher or Lower!)' : ''}
        </div>
        <h2 className="font-display" style={{ margin: '6px 0 10px' }}>
          Does {rightCard.name} have HIGHER or LOWER {attr.label} than {leftCard.name}?
        </h2>
        {feedback && <div style={{ color: gameOver ? '#fca5a5' : '#6ee7b7', fontWeight: 600, marginBottom: 10 }}>{feedback}</div>}

        {gameOver ? (
          <button type="button" className="btn btn-primary" onClick={() => startNew(masterCards)}>
            <RotateCcw size={16} /> Play Again
          </button>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" disabled={revealedStat} onClick={() => handleGuess('higher')}>
              <ArrowUp size={18} /> Higher ({'>='} {formatStatValue(leftCard.stats?.[attr.key], attr.key)})
            </button>
            <button type="button" className="btn btn-secondary" disabled={revealedStat} onClick={() => handleGuess('lower')}>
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
            Challenger: {revealedStat ? formatStatValue(rightCard.stats?.[attr.key], attr.key) : '???'} {attr.label}
          </div>
          {revealedStat ? (
            <PlayerCard card={rightCard} variant="revealed" highlightedAttribute={attr.key} isWinner={!gameOver} />
          ) : (
            <div className="cricket-card trading-card" style={{ padding: 14 }}>
              <PlayerCard card={rightCard} variant="preview" selectable={false} />
              <div
                style={{
                  marginTop: 12,
                  padding: '28px 16px',
                  borderRadius: 12,
                  background: 'rgba(7, 11, 20, 0.85)',
                  border: '1.5px dashed rgba(245, 158, 11, 0.45)',
                  textAlign: 'center',
                }}
              >
                <HelpCircle size={32} color="#f59e0b" />
                <div className="font-display" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fcd34d', marginTop: 6 }}>
                  ??? {attr.label}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Guess Higher or Lower above to reveal {rightCard.name}&apos;s stat!
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
