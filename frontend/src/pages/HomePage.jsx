import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  PlusCircle,
  LogIn,
  ShieldCheck,
  Layers,
  BookOpen,
  LogOut,
  Mic,
  Swords,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api.js';
import { audioService } from '../services/audioService.js';
import { disconnectSocket } from '../services/socket.js';
import { PlayerCard } from '../components/PlayerCard.jsx';
import { CenturySticker, SixerSticker, BowlerStrikeSticker } from '../components/CricketStickers.jsx';

export function HomePage({ session, onSaveName, onLogout }) {
  const navigate = useNavigate();
  const [name, setName] = useState(session?.displayName || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [featuredCards, setFeaturedCards] = useState([]);

  useEffect(() => {
    setName(session?.displayName || '');
  }, [session?.displayName]);

  useEffect(() => {
    let active = true;
    api
      .getFeaturedCards()
      .then((res) => {
        if (active && res?.cards?.length) {
          setFeaturedCards(res.cards);
        }
      })
      .catch(() => {
        // Ignore if backend waking up
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAction(targetPath) {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Please enter a display name (at least 2 characters).');
      return;
    }
    setError('');
    setBusy(true);
    try {
      audioService.unlockAudio();
      audioService.speak('Welcome to Cricket Card Battle!', { priority: 'normal', dedupeKey: 'welcome_home' });
      await onSaveName(trimmed);
      navigate(targetPath);
    } catch (err) {
      setError(err.message || 'Could not start guest session.');
    } finally {
      setBusy(false);
    }
  }

  const heroCard = featuredCards.find((c) => c.name === 'Sachin Tendulkar') || featuredCards[0] || null;
  const galleryCards = featuredCards.slice(0, 6);

  return (
    <div className="container">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="panel" style={{ background: 'linear-gradient(155deg, rgba(22, 33, 58, 0.94), rgba(11, 17, 30, 0.96))' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span className="badge badge-gold">
              <Users size={12} /> 2–5 Players
            </span>
            <span className="badge badge-blue">
              <Layers size={12} /> 200 World Cricket Cards
            </span>
            <span className="badge badge-green">
              <Mic size={12} /> Live Voice Commentary
            </span>
          </div>

          <h1 className="hero-title font-display" style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.3rem)' }}>
            RULE THE WORLD STAGE. <span style={{ color: 'var(--accent-gold)' }}>WIN EVERY CARD.</span>
          </h1>
          <p className="hero-subtitle">
            Step into real-time multiplayer International Cricket trump battles across Test, ODI &amp; T20I legends.
            Compare 12 career stats—including Best Bowling &amp; Economy (lower wins!)—and sweep the table.
          </p>

          <label style={{ display: 'block', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            Active Guest Display Name
          </label>
          <input
            className="input"
            type="text"
            maxLength={24}
            placeholder="e.g. CricketKing"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          {error && (
            <div className="alert alert-error" style={{ marginTop: 12 }}>
              {error}
            </div>
          )}

          <div className="cta-row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleAction('/create')}>
              <PlusCircle size={18} />
              Create Room
            </button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => handleAction('/join')}>
              <LogIn size={18} />
              Join Room
            </button>
            {session?.displayName && (
              <button
                type="button"
                className="btn btn-danger"
                disabled={busy}
                onClick={() => {
                  disconnectSocket();
                  onLogout?.();
                  setName('');
                }}
              >
                <LogOut size={18} />
                Logout Guest
              </button>
            )}
          </div>
        </div>

        {/* Hero Featured Wildcard Legend Card */}
        <div className="hero-card-fan">
          {heroCard ? (
            <div className="hero-spotlight-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="badge badge-gold">
                  <Sparkles size={12} /> {heroCard.specialCard !== 'Standard' ? heroCard.specialCard : 'Featured Legend'}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Test • ODI • T20I (2007–2026)</span>
              </div>
              <PlayerCard card={heroCard} variant="full" selectable={false} />
            </div>
          ) : (
            <div className="panel">
              <h2 style={{ marginTop: 0 }}>200 International Cricketers</h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                Compare 12 verified international career stats across Test, ODI, and T20I cricket.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Animated World Records Marquee */}
      <div className="ticker-wrap" aria-label="International Career Leaders Ticker">
        <div className="ticker-track">
          <span>🏏 <strong>SACHIN TENDULKAR</strong> • 34,357 Intl Runs</span>
          <span>🔥 <strong>ROHIT SHARMA</strong> • HOTSHOT • 3x 200s</span>
          <span>👑 <strong>VIRAT KOHLI</strong> • HOTSHOT • 80+ Intl 100s</span>
          <span>🎯 <strong>MUTTIAH MURALITHARAN</strong> • 1,347 Intl Wickets</span>
          <span>⚡ <strong>JASPRIT BUMRAH</strong> • Elite Economy</span>
          <span>🦁 <strong>BRIAN LARA</strong> • LEGEND • 400* High Score</span>
          <span>🏏 <strong>SACHIN TENDULKAR</strong> • 34,357 Intl Runs</span>
          <span>🔥 <strong>ROHIT SHARMA</strong> • HOTSHOT • 3x 200s</span>
          <span>👑 <strong>VIRAT KOHLI</strong> • HOTSHOT • 80+ Intl 100s</span>
          <span>🎯 <strong>MUTTIAH MURALITHARAN</strong> • 1,347 Intl Wickets</span>
        </div>
      </div>

      {/* About the Game: 3-Step Visual Strip */}
      <section className="home-section">
        <div className="home-section-header">
          <div>
            <span className="badge badge-blue">About the Game</span>
            <h2 className="font-display" style={{ margin: '6px 0 0', fontSize: '1.9rem' }}>
              How a Battle Unfolds
            </h2>
          </div>
          <Link to="/rules" className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '0.88rem' }}>
            <BookOpen size={16} /> Full Rules &amp; Tie Guide
          </Link>
        </div>

        <div className="steps-3-grid">
          <div className="step-feature-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div className="step-num-badge">1</div>
              <SixerSticker label="10 Cards" />
            </div>
            <h3 style={{ margin: '8px 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={18} color="#38bdf8" /> 10 Cards Dealt
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Every player (2–5 per room) receives 10 shuffled cards from the 200-player World Cricket deck. Opponents&apos;
              cards stay hidden.
            </p>
          </div>

          <div className="step-feature-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div className="step-num-badge">2</div>
              <BowlerStrikeSticker label="12 Stats" />
            </div>
            <h3 style={{ margin: '8px 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Swords size={18} color="#f59e0b" /> Call Your Best Stat
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              On your 60-second turn, choose 1 of 12 international stats (lower Economy wins!). Cards reveal
              one-by-one with live commentary.
            </p>
          </div>

          <div className="step-feature-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div className="step-num-badge">3</div>
              <CenturySticker label="Win All!" />
            </div>
            <h3 style={{ margin: '8px 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Trophy size={18} color="#10b981" /> Sweep &amp; Rank
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
              Winner collects all played cards. Round limits (60/70/75 for 3/4/5 players) keep matches fast—most cards
              wins!
            </p>
          </div>
        </div>
      </section>

      {/* Top Special & Legendary Cards Gallery */}
      {galleryCards.length > 0 && (
        <section className="home-section">
          <div className="home-section-header">
            <div>
              <span className="badge badge-gold">Hall of Fame</span>
              <h2 className="font-display" style={{ margin: '6px 0 0', fontSize: '1.9rem' }}>
                Special &amp; Legendary Cards
              </h2>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              200 World Icons • 80 Common • 60 Rare • 44 Epic • 16 Legendary
            </div>
          </div>

          <div className="featured-cards-grid">
            {galleryCards.map((card) => (
              <PlayerCard key={card.id} card={card} variant="full" selectable={false} />
            ))}
          </div>
        </section>
      )}

      {/* Fair Play Footer Strip */}
      <section className="home-section" style={{ marginBottom: 48 }}>
        <div className="panel" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={28} color="#10b981" />
            <div>
              <div style={{ fontWeight: 700 }}>Server-Authoritative Fair Play</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Shuffling, turn order, tie pots, and 60s reconnect protection are enforced on the Node.js server.
              </div>
            </div>
          </div>
          <div className="cta-row" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => handleAction('/create')}>
              Start a Match Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
