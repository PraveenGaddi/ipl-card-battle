import { useState } from 'react';
import { Shield, Sparkles } from 'lucide-react';
import { ATTRIBUTES, COUNTRY_CODES, COUNTRY_COLORS, formatStatValue, getInitials } from '../utils/constants.js';

const CATEGORY_DOT_COLORS = {
  Batting: '#f59e0b',
  Bowling: '#38bdf8',
  Fielding: '#10b981',
  Experience: '#a855f7',
};

export function HiddenCardBack({ label = 'Cricket Card', count }) {
  return (
    <div className="card-back-stack">
      <div className="card-back" aria-label="Hidden opponent card">
        <div className="card-back-emblem">
          <Shield size={16} />
        </div>
        <div style={{ fontWeight: 700, color: '#fcd34d', fontSize: '0.86rem', letterSpacing: '0.03em' }}>
          {label}
        </div>
        {typeof count === 'number' && (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: 2 }}>
            <strong style={{ color: 'var(--text-primary)' }}>{count}</strong> {count === 1 ? 'card' : 'cards'} left
          </div>
        )}
      </div>
    </div>
  );
}

export function PlayerCard({
  card,
  variant = 'full', // 'full' | 'revealed' | 'preview'
  selectable = false,
  lockedAttribute = null,
  highlightedAttribute = null,
  isWinner = false,
  onSelectAttribute = null,
  disabled = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!card) return null;

  const countryBg = COUNTRY_COLORS[card.country] || 'linear-gradient(135deg, #334155, #0f172a)';
  const countryCode = COUNTRY_CODES[card.country] || card.country?.slice(0, 3).toUpperCase() || 'INT';
  const showImage = Boolean(card.image) && !imgFailed;
  const isSpecial = card.specialCard && card.specialCard !== 'Standard';

  if (variant === 'preview') {
    return (
      <div className={`cricket-card rarity-${card.rarity}`} style={{ padding: 12 }}>
        <div className="card-header">
          {showImage ? (
            <img
              src={card.image}
              alt={card.name}
              className="player-avatar player-photo"
              style={{ width: 46, height: 46 }}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="player-avatar" style={{ background: countryBg, width: 46, height: 46, fontSize: '0.9rem' }}>
              {getInitials(card.name)}
            </div>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {card.name}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
              {countryCode} • {card.role}
            </div>
          </div>
          <span className={`rarity-pill ${card.rarity}`}>{isSpecial ? card.specialCard : card.rarity}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`cricket-card rarity-${card.rarity} ${isSpecial ? 'special-edition-card' : ''} ${
        isWinner ? 'winner-glow' : ''
      } ${variant === 'revealed' ? 'card-reveal-anim' : ''}`}
    >
      {isSpecial && (
        <div className="special-card-strip">
          <Sparkles size={12} /> {card.specialCard}
        </div>
      )}

      <div className="card-header">
        {showImage ? (
          <img
            src={card.image}
            alt={card.name}
            className="player-avatar player-photo"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="player-avatar" style={{ background: countryBg }}>
            {getInitials(card.name)}
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              #{String(card.cardNumber).padStart(3, '0')} • {countryCode}
            </span>
            <span className={`rarity-pill ${card.rarity}`}>{card.rarity}</span>
          </div>
          <h3 style={{ margin: '2px 0', fontSize: variant === 'revealed' ? '1.1rem' : '1.3rem' }}>{card.name}</h3>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {card.role} • {card.country}
          </div>
        </div>
      </div>

      {variant === 'revealed' && highlightedAttribute ? (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            background: isWinner ? 'rgba(16, 185, 129, 0.16)' : 'rgba(7, 11, 20, 0.65)',
            border: `1px solid ${isWinner ? 'rgba(16, 185, 129, 0.5)' : 'var(--border-subtle)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {highlightedAttribute === 'overallRating'
              ? 'Overall Rating'
              : ATTRIBUTES.find((a) => a.key === highlightedAttribute)?.label || highlightedAttribute}
          </span>
          <strong style={{ fontSize: '1.25rem', color: isWinner ? '#6ee7b7' : 'var(--text-primary)' }}>
            {highlightedAttribute === 'overallRating'
              ? card.rarity
              : formatStatValue(card.stats?.[highlightedAttribute], highlightedAttribute)}
          </strong>
        </div>
      ) : (
        <div className="stats-grid">
          {ATTRIBUTES.map((attr) => {
            const val = card.stats?.[attr.key];
            const isLocked = lockedAttribute === attr.key;
            const isHighlighted = highlightedAttribute === attr.key;
            const canClick =
              selectable && !disabled && (!lockedAttribute || lockedAttribute === attr.key);

            return (
              <button
                key={attr.key}
                type="button"
                className={`stat-btn ${canClick ? 'selectable' : ''} ${isHighlighted ? 'highlighted' : ''} ${
                  isLocked ? 'locked-attr' : ''
                }`}
                disabled={!canClick}
                onClick={() => canClick && onSelectAttribute?.(attr.key)}
                title={
                  canClick
                    ? attr.lowerWins
                      ? `Compare ${attr.label} (Lower value wins!)`
                      : `Compare ${attr.label}`
                    : undefined
                }
              >
                <span className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: CATEGORY_DOT_COLORS[attr.category] || '#94a3b8',
                      flexShrink: 0,
                    }}
                  />
                  {attr.label}
                </span>
                <span className="stat-value" style={{ color: val === null ? 'var(--text-muted)' : undefined }}>
                  {formatStatValue(val, attr.key)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
