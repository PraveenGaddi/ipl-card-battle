import { useState } from 'react';
import {
  Shield,
  Sparkles,
  Crown,
  Star,
  TrendingUp,
  ArrowDownCircle,
  Zap,
  Target,
  Award,
  Flame,
  Calendar,
  Hand,
  Disc,
} from 'lucide-react';
import { ATTRIBUTES, COUNTRY_CODES, COUNTRY_COLORS, formatStatValue, getInitials } from '../utils/constants.js';
import { CountryFlagBadge, CricketerIllustration } from './CricketerIllustration.jsx';

const STAT_ICONS = {
  matches: { Icon: Calendar, color: '#a855f7' },
  runs: { Icon: Zap, color: '#f59e0b' },
  highestScore: { Icon: Star, color: '#fbbf24' },
  batAvg: { Icon: TrendingUp, color: '#f59e0b' },
  centuries: { Icon: Award, color: '#fcd34d' },
  halfCenturies: { Icon: Flame, color: '#fb923c' },
  fours: { Icon: Zap, color: '#f59e0b' },
  sixes: { Icon: Sparkles, color: '#fbbf24' },
  wickets: { Icon: Target, color: '#38bdf8' },
  bestBowling: { Icon: Disc, color: '#38bdf8' },
  economy: { Icon: ArrowDownCircle, color: '#60a5fa' },
  fiveWickets: { Icon: Flame, color: '#38bdf8' },
  catches: { Icon: Hand, color: '#10b981' },
  stumpings: { Icon: Shield, color: '#34d399' },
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
  const isSpecial = card.specialCard && card.specialCard !== 'Standard';
  const portraitSrc = card.image && !imgFailed ? `${import.meta.env.BASE_URL}${card.image}` : null;

  if (variant === 'preview') {
    return (
      <div className={`cricket-card rarity-${card.rarity}`} style={{ padding: 12, maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
        <div className="card-header">
          <div className="player-avatar" style={{ background: countryBg, width: 46, height: 46, overflow: 'hidden' }}>
            {portraitSrc ? (
              <img
                src={portraitSrc}
                alt={card.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%' }}
                onError={() => setImgFailed(true)}
              />
            ) : (
              <CricketerIllustration name={card.name} country={card.country} role={card.role} size="sm" />
            )}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {card.name}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.76rem', display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap', overflow: 'hidden' }}>
              <CountryFlagBadge country={card.country} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{countryCode} • {card.role}</span>
            </div>
          </div>
          <span className={`rarity-pill ${card.rarity}`} style={{ flexShrink: 0, fontSize: '0.66rem', padding: '2px 7px' }}>
            {card.rarity}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`cricket-card trading-card rarity-${card.rarity} ${isSpecial ? 'special-edition-card' : ''} ${
        isWinner ? 'winner-glow' : ''
      } ${variant === 'revealed' ? 'card-reveal-anim' : ''}`}
    >
      {/* Top Special Ribbon */}
      {isSpecial && (
        <div className="special-card-strip">
          <Star size={12} fill="currentColor" /> {card.specialCard}
        </div>
      )}

      {/* Stadium Hero Portrait Stage */}
      <div className="card-hero-stage" style={{ background: `${countryBg}` }}>
        <div className="card-hero-overlay" />

        {/* Top-left: Initials Shield + Card No + Country Flag */}
        <div className="card-top-left">
          <div className="card-initials-shield" style={{ background: countryBg }}>
            {getInitials(card.name)}
          </div>
          <div className="card-code-row">
            <span>#{String(card.cardNumber).padStart(3, '0')} • {countryCode}</span>
            <CountryFlagBadge country={card.country} />
          </div>
        </div>

        {/* Top-right: Crown + Rarity Crest */}
        <div className="card-top-right">
          {card.rarity === 'Legendary' && <Crown size={16} color="#fcd34d" fill="#f59e0b" />}
          <span className={`rarity-pill ${card.rarity}`}>{card.rarity}</span>
        </div>

        {/* Stadium Portrait Photo or Illustrated Cricketer Bust */}
        {portraitSrc ? (
          <img
            className="card-hero-photo"
            src={portraitSrc}
            alt={card.name}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="card-hero-illus-wrap">
            <CricketerIllustration name={card.name} country={card.country} role={card.role} size="hero" />
          </div>
        )}

        {/* Bold Player Name & Role Divider */}
        <div className="card-name-banner">
          <h3 className="card-hero-name">{card.name}</h3>
          <div className="card-hero-sub">
            <span className="card-sub-line" />
            <span>{card.role} • {card.country}</span>
            <span className="card-sub-line" />
          </div>
        </div>
      </div>

      {/* Stat Comparison or Full 14-Attribute Grid */}
      {variant === 'revealed' && highlightedAttribute ? (
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            background: isWinner ? 'rgba(16, 185, 129, 0.16)' : 'rgba(7, 11, 20, 0.78)',
            border: `1.5px solid ${isWinner ? 'rgba(16, 185, 129, 0.65)' : 'rgba(245, 158, 11, 0.45)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 600 }}>
            {highlightedAttribute === 'overallRating'
              ? 'Overall Rating'
              : ATTRIBUTES.find((a) => a.key === highlightedAttribute)?.label || highlightedAttribute}
          </span>
          <strong style={{ fontSize: '1.35rem', color: isWinner ? '#6ee7b7' : '#fcd34d' }}>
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
            const iconCfg = STAT_ICONS[attr.key] || { Icon: Star, color: '#94a3b8' };
            const StatIcon = iconCfg.Icon;

            return (
              <button
                key={attr.key}
                type="button"
                className={`stat-btn trading-stat-btn ${canClick ? 'selectable' : ''} ${
                  isHighlighted ? 'highlighted' : ''
                } ${isLocked ? 'locked-attr' : ''}`}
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
                  <StatIcon size={14} color={iconCfg.color} style={{ flexShrink: 0 }} />
                  <span>{attr.label}</span>
                </span>
                <span className="stat-value" style={{ color: val === null ? 'var(--text-muted)' : '#f8fafc' }}>
                  {formatStatValue(val, attr.key)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Stadium Crowd Silhouette Footer */}
      <div className="card-crowd-footer" aria-hidden="true" />
    </div>
  );
}
