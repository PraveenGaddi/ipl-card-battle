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
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackStatus, setFeedbackStatus] = useState('');
  const [totalMatches, setTotalMatches] = useState(0);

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
    api
      .getLeaderboard()
      .then((res) => {
        if (active && typeof res?.totalMatches === 'number') {
          setTotalMatches(res.totalMatches);
        }
      })
      .catch(() => {});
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
  const tickerPlayers = featuredCards.slice(0, 4);

  return (
    <div className="container">
      {/* Centered Hero Header (crickauction.in layout, Midnight Gold & Sapphire theme) */}
      <section className="hero-centered">
        <div className="hero-pill-row">
          <span className="badge badge-gold">
            <Users size={12} /> 2–5 Players
          </span>
          <span className="badge badge-blue">
            <Layers size={12} /> 84 Iconic ODI Cards
          </span>
          <span className="badge badge-green">
            <Mic size={12} /> Live Voice Commentary
          </span>
          {totalMatches > 0 && (
            <span className="badge badge-gold">
              <Trophy size={12} /> {totalMatches} Matches Played
            </span>
          )}
        </div>

        <h1 className="hero-title font-display hero-title-xl">
          CRICKET CARD <span style={{ color: 'var(--accent-gold)' }}>BATTLE</span>
        </h1>
        <p className="hero-subtitle hero-subtitle-centered">
          Play a real-time ODI trump-card battle with friends—compare 14 career stats, trigger 9s Counter-Challenges,
          and swap your top card to sweep the table.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
          <Link to="/rules" className="hero-pill-cta">
            <BookOpen size={15} />
            <span>How to Play &amp; Rules</span>
            <span style={{ opacity: 0.7 }}>›</span>
          </Link>
        </div>
      </section>

      {/* Split Hub Panel (Desktop: 50/50 split; Mobile: Entry Hub moves to top!) */}
      <section className="hub-split-card">
        {/* Left Column: Live Arena Status & Sample Legends */}
        <div className="hub-left">
          <div className="hub-live-banner">
            <div>
              <div className="hub-live-dot-row">
                <span className="live-pulse-dot" />
                <span>LIVE MULTIPLAYER ARENA</span>
              </div>
              <div className="hub-live-count font-display">84</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                ODI Legends · 14 Career Stats
              </div>
            </div>
            <div className="hub-mini-preview">
              {heroCard && (
                <div className="hub-hero-badge-card">
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {heroCard.name}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 }}>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{heroCard.country} • {heroCard.role}</span>
                    <span className={`rarity-pill ${heroCard.rarity}`} style={{ fontSize: '0.65rem', padding: '2px 7px' }}>
                      {heroCard.rarity}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="hub-feed-header">
            <span>FEATURED LEGENDS</span>
            <span style={{ color: 'var(--accent-gold)' }}>ODI CAREER (2026)</span>
          </div>

          <div className="hub-feed-list">
            {(tickerPlayers.length > 0 ? tickerPlayers : [
              { id: 'f1', name: 'Virat Kohli', country: 'India', role: 'Batter', rarity: 'Legendary', stats: { runs: 14181 } },
              { id: 'f2', name: 'Sachin Tendulkar', country: 'India', role: 'Batter', rarity: 'Legendary', stats: { runs: 18426 } },
              { id: 'f3', name: 'Rohit Sharma', country: 'India', role: 'Batter', rarity: 'Legendary', stats: { runs: 11168 } },
              { id: 'f4', name: 'MS Dhoni', country: 'India', role: 'Wicketkeeper-Batter', rarity: 'Legendary', stats: { runs: 10773 } },
            ]).map((p) => (
              <div key={p.id} className="hub-feed-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span className={`rarity-pill ${p.rarity}`} style={{ fontSize: '0.68rem', padding: '2px 7px' }}>
                    {p.rarity}
                  </span>
                  <strong style={{ fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </strong>
                  <span className="hub-feed-country" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{p.country}</span>
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--accent-gold)', whiteSpace: 'nowrap' }}>
                  {(p.stats?.runs ?? 0).toLocaleString()} Runs
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (Moves to Top on Mobile): Guest Entry Hub */}
        <div className="hub-right">
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--accent-gold)' }}>
              WELCOME, CAPTAIN
            </div>
            <h2 className="font-display" style={{ margin: '4px 0 0', fontSize: '1.65rem' }}>
              ENTER THE BATTLE HUB
            </h2>
          </div>

          <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            Guest Display Name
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
            <div className="alert alert-error" style={{ marginTop: 10 }}>
              {error}
            </div>
          )}

          <div className="hub-cta-stack">
            <button
              type="button"
              className="btn btn-primary hub-btn-tall"
              disabled={busy}
              onClick={() => handleAction('/create')}
            >
              <PlusCircle size={18} />
              CREATE PRIVATE ROOM
            </button>

            <div className="hub-or-divider">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary hub-btn-tall"
              disabled={busy}
              onClick={() => handleAction('/join')}
            >
              <LogIn size={18} />
              JOIN WITH ROOM CODE
            </button>
          </div>

          {session?.displayName && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <button
                type="button"
                className="btn-link-muted"
                disabled={busy}
                onClick={() => {
                  disconnectSocket();
                  onLogout?.();
                  setName('');
                }}
              >
                <LogOut size={14} /> Switch Guest ({session.displayName})
              </button>
            </div>
          )}
        </div>
      </section>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
        <Link to="/leaderboard" className="hero-pill-cta">
          <Trophy size={14} color="#f59e0b" />
          <span>GLOBAL LEADERBOARD</span>
        </Link>
        <Link to="/rules" className="hero-pill-cta">
          <Sparkles size={14} color="#38bdf8" />
          <span>VIEW ALL 14 STATS &amp; TOKENS</span>
        </Link>
      </div>

      {/* Our Special Games Section (crickauction.in 2x2 preview style) */}
      <section className="home-section">
        <div className="home-section-header">
          <div>
            <span className="badge badge-gold">Free-to-Play Arcade</span>
            <h2 className="font-display" style={{ margin: '6px 0 0', fontSize: '1.9rem' }}>
              OUR SPECIAL GAMES
            </h2>
          </div>
          <Link to="/special-games" className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '0.86rem' }}>
            All Games →
          </Link>
        </div>

        <div className="special-games-grid special-2x2">
          <div className="special-game-card">
            <div className="special-preview-box preview-teen-patti" style={{ minHeight: 112 }}>
              <div className="preview-chip-row">
                <span className="badge badge-gold">MULTIPLAYER &amp; BOT</span>
                <span className="badge badge-green">100% FREE PTS</span>
              </div>
              <div className="preview-caption">CRICKET TEEN PATTI · 3-CARD SHOWDOWN</div>
            </div>
            <div className="special-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 className="font-display" style={{ margin: 0 }}>Cricket Teen Patti</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Link to="/create?mode=teen_patti" className="btn btn-primary" style={{ padding: '5px 10px', fontSize: '0.76rem' }}>
                    Multiplayer
                  </Link>
                  <Link to="/special/teen-patti" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }}>
                    Solo Bot
                  </Link>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '6px 0 0' }}>
                Play Blind or Seen with Golden XI &amp; Trail combos using free virtual Match Points.
              </p>
            </div>
          </div>

          <div className="special-game-card">
            <div className="special-preview-box preview-solo-bot" style={{ minHeight: 112 }}>
              <div className="preview-chip-row">
                <span className="badge badge-blue">SOLO VS AI BOT</span>
                <span className="badge badge-gold">INSTANT 1V1</span>
              </div>
              <div className="preview-caption">ROOKIE · PRO · LEGEND DIFFICULTY</div>
            </div>
            <div className="special-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 className="font-display" style={{ margin: 0 }}>Solo vs AI Card Battle</h3>
                <Link to="/special/solo-battle" className="btn btn-primary" style={{ padding: '5px 12px', fontSize: '0.78rem' }}>
                  PLAY
                </Link>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '6px 0 0' }}>
                Full 10-card trump battle against an AI Bot with Counter &amp; Swap tokens.
              </p>
            </div>
          </div>

          <div className="special-game-card">
            <div className="special-preview-box preview-higher-lower" style={{ minHeight: 112 }}>
              <div className="preview-chip-row">
                <span className="badge badge-green">SOLO STREAK</span>
              </div>
              <div className="preview-caption">HIGHER OR LOWER · 84 LEGENDS</div>
            </div>
            <div className="special-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 className="font-display" style={{ margin: 0 }}>Higher or Lower</h3>
                <Link to="/special/higher-lower" className="btn btn-primary" style={{ padding: '5px 12px', fontSize: '0.78rem' }}>
                  PLAY
                </Link>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '6px 0 0' }}>
                Predict which ODI Legend holds the higher or lower stat to build your best streak.
              </p>
            </div>
          </div>

          <div className="special-game-card">
            <div className="special-preview-box preview-blind-lineup" style={{ minHeight: 112 }}>
              <div className="preview-chip-row">
                <span className="badge badge-blue">VS AI BOT</span>
                <span className="badge badge-gold">STRATEGY</span>
              </div>
              <div className="preview-caption">BLIND 5-CARD LINEUP</div>
            </div>
            <div className="special-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 className="font-display" style={{ margin: 0 }}>Blind 5-Card Lineup</h3>
                <Link to="/special/blind-lineup" className="btn btn-primary" style={{ padding: '5px 12px', fontSize: '0.78rem' }}>
                  PLAY
                </Link>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '6px 0 0' }}>
                Assign 5 mystery ODI cards into stat slots one by one, then battle the AI Bot.
              </p>
            </div>
          </div>

          <div className="special-game-card">
            <div className="special-preview-box preview-blind-lineup" style={{ minHeight: 112 }}>
              <div className="preview-chip-row">
                <span className="badge badge-gold">MULTIPLAYER &amp; AI</span>
                <span className="badge badge-blue">1–10 RANK</span>
              </div>
              <div className="preview-caption">BLIND 1–10 RANKING · AI JUDGE</div>
            </div>
            <div className="special-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <h3 className="font-display" style={{ margin: 0 }}>Blind 1–10 Ranking</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Link to="/create?mode=blind_rank" className="btn btn-primary" style={{ padding: '5px 10px', fontSize: '0.76rem' }}>
                    Multiplayer
                  </Link>
                  <Link to="/special/blind-rank" className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.76rem' }}>
                    Solo AI
                  </Link>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '6px 0 0' }}>
                Rank 10 mystery players #1–#10 blindly; AI Judge scores everyone by verified stats!
              </p>
            </div>
          </div>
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
              Every player (2–5 per room) receives 10 shuffled cards from the 84-player ODI Legends deck. Opponents&apos;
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
              84 ODI Stars • 22 Legendary • 35 Epic • 24 Rare • 3 Common
            </div>
          </div>

          <div className="featured-cards-grid">
            {galleryCards.map((card) => (
              <PlayerCard key={card.id} card={card} variant="full" selectable={false} />
            ))}
          </div>
        </section>
      )}

      {/* Note From The Dev (crickauction.in style using GitHub profile) */}
      <section className="home-section" style={{ marginBottom: 16 }}>
        <div className="dev-note-card">
          <div className="dev-note-header">
            <img
              src="https://github.com/PraveenGaddi.png"
              alt="Praveen Gaddi"
              className="dev-note-avatar"
            />
            <div>
              <div className="font-display" style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '0.04em' }}>
                NOTE FROM THE DEV
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Praveen Gaddi • Creator &amp; Developer
              </div>
            </div>
          </div>

          <p className="dev-note-bio">
            Hey, I&apos;m Praveen, building Cricket Card Battle as a free fan project for cricket lovers. Every match
            runs in real time with 84 ODI Legends, tactical Counter-Challenges, Card Swaps, Cricket Teen Patti, and Solo
            vs AI modes—100% free with zero real-money stakes. Thanks for playing!
          </p>

          <div className="dev-note-pills">
            <span className="dev-pill"><span className="dev-pill-dot" /> Free-to-play</span>
            <span className="dev-pill"><span className="dev-pill-dot" /> Solo dev</span>
            <span className="dev-pill"><span className="dev-pill-dot" /> Fan simulation</span>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: '1 1 140px', justifyContent: 'center' }}
              onClick={() => {
                setShowFeedback((s) => !s);
                setFeedbackStatus('');
              }}
            >
              💬 Send Feedback
            </button>
            <a
              href="https://github.com/PraveenGaddi"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ flex: '1 1 140px', justifyContent: 'center' }}
            >
              GitHub Profile →
            </a>
          </div>

          {showFeedback && (
            <form
              style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}
              onSubmit={async (e) => {
                e.preventDefault();
                if (feedbackText.trim().length < 3) {
                  setFeedbackStatus('Please write at least 3 characters.');
                  return;
                }
                try {
                  await api.submitFeedback(session?.displayName || name || 'Guest', feedbackText.trim());
                  setFeedbackText('');
                  setFeedbackStatus('Thanks! Your feedback was saved to Supabase.');
                } catch (err) {
                  setFeedbackStatus(err.message || 'Could not send feedback.');
                }
              }}
            >
              <textarea
                className="input"
                rows={3}
                maxLength={500}
                placeholder="Share a bug report, card suggestion, or feature idea..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
              />
              {feedbackStatus && (
                <div style={{ fontSize: '0.84rem', color: '#6ee7b7' }}>{feedbackStatus}</div>
              )}
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                Submit Feedback
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
