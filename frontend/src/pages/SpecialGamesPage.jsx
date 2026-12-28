import { Link } from 'react-router-dom';
import { Swords, Flame, Sparkles, Layers, Users, Bot, ArrowRight } from 'lucide-react';

export function SpecialGamesPage() {
  return (
    <div className="container" style={{ margin: '28px auto 48px' }}>
      <div style={{ marginBottom: 24 }}>
        <span className="badge badge-gold">Our Special Games</span>
        <h1 className="font-display" style={{ margin: '8px 0 6px', fontSize: 'clamp(1.9rem, 4vw, 2.7rem)' }}>
          SPECIAL CRICKET <span style={{ color: 'var(--accent-gold)' }}>MODES</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0, maxWidth: 640 }}>
          100% free-to-play skill &amp; strategy games powered by our 84 ODI Legends deck—play Cricket Teen Patti
          with friends or challenge AI Bots solo.
        </p>
      </div>

      <div className="special-games-grid">
        {/* 1. Cricket Teen Patti (Multiplayer + Solo vs AI Bot) */}
        <div className="special-game-card">
          <div className="special-preview-box preview-teen-patti">
            <div className="preview-chip-row">
              <span className="badge badge-gold">MULTIPLAYER</span>
              <span className="badge badge-green">100% FREE PTS</span>
            </div>
            <div className="preview-mini-cards">
              <div className="mini-card-tile">VK</div>
              <div className="mini-card-tile accent">HP</div>
              <div className="mini-card-tile">JB</div>
            </div>
            <div className="preview-caption">GOLDEN XI · 1,000 FREE POINTS</div>
          </div>

          <div className="special-card-body">
            <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
              Cricket Teen Patti
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 14px' }}>
              3-card Legends Showdown! Play Blind or Seen, Chaal, Pack, or Show with Golden XI &amp; Trail combos using
              free virtual Match Points.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link to="/create?mode=teen_patti" className="btn btn-primary" style={{ flex: 1, minWidth: 130, fontSize: '0.82rem', padding: '9px 12px' }}>
                <Users size={15} /> Multiplayer
              </Link>
              <Link to="/special/teen-patti" className="btn btn-secondary" style={{ flex: 1, minWidth: 130, fontSize: '0.82rem', padding: '9px 12px' }}>
                <Bot size={15} /> Solo vs Bots
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Solo vs AI Bot (1v1 Card Battle) */}
        <div className="special-game-card">
          <div className="special-preview-box preview-solo-bot">
            <div className="preview-chip-row">
              <span className="badge badge-blue">SOLO VS BOT</span>
              <span className="badge badge-gold">⚡ + 🔄</span>
            </div>
            <div className="preview-vs-row">
              <span>YOU (10)</span>
              <Swords size={20} color="#f59e0b" />
              <span>AI BOT (10)</span>
            </div>
            <div className="preview-caption">ROOKIE · PRO · LEGEND AI</div>
          </div>

          <div className="special-card-body">
            <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
              Solo vs AI Card Battle
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 14px' }}>
              Instant 1v1 10-card trump battle against an AI Bot with Counter-Challenge &amp; 1-Time Card Swap—no waiting
              for a room.
            </p>
            <Link to="/special/solo-battle" className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem', padding: '10px 14px' }}>
              Play Solo Battle <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* 3. Higher or Lower */}
        <div className="special-game-card">
          <div className="special-preview-box preview-higher-lower">
            <div className="preview-chip-row">
              <span className="badge badge-green">SOLO STREAK</span>
            </div>
            <div className="preview-duel-row">
              <div className="duel-stat-pill">14,181</div>
              <span style={{ fontWeight: 800, color: '#f59e0b' }}>VS</span>
              <div className="duel-stat-pill mystery">???</div>
            </div>
            <div className="preview-caption">HIGHER OR LOWER?</div>
          </div>

          <div className="special-card-body">
            <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
              Higher or Lower
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 14px' }}>
              Guess whether the next ODI Legend has a higher or lower career stat (lower Economy wins!). Build your
              personal best streak.
            </p>
            <Link to="/special/higher-lower" className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem', padding: '10px 14px' }}>
              <Flame size={15} /> Start Streak
            </Link>
          </div>
        </div>

        {/* 4. Blind 5-Card Lineup */}
        <div className="special-game-card">
          <div className="special-preview-box preview-blind-lineup">
            <div className="preview-chip-row">
              <span className="badge badge-blue">VS AI BOT</span>
              <span className="badge badge-gold">STRATEGY</span>
            </div>
            <div className="preview-slots-row">
              <span>Runs</span>
              <span>Wkts</span>
              <span>6s</span>
              <span>Econ</span>
              <span>Catch</span>
            </div>
            <div className="preview-caption">DRAFT 5 MYSTERY CARDS</div>
          </div>

          <div className="special-card-body">
            <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
              Blind 5-Card Lineup
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 14px' }}>
              Draw 5 ODI Legends one-by-one and lock each into a stat slot without knowing who comes next, then face the
              AI Bot&apos;s lineup!
            </p>
            <Link to="/special/blind-lineup" className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem', padding: '10px 14px' }}>
              <Layers size={15} /> Draft Lineup
            </Link>
          </div>
        </div>
        {/* 5. Blind 1-10 Ranking (Multiplayer + AI Judge) */}
        <div className="special-game-card">
          <div className="special-preview-box preview-blind-lineup">
            <div className="preview-chip-row">
              <span className="badge badge-gold">MULTIPLAYER</span>
              <span className="badge badge-blue">AI JUDGE</span>
            </div>
            <div className="preview-slots-row">
              <span>#1</span>
              <span>#2</span>
              <span>...</span>
              <span>#9</span>
              <span>#10</span>
            </div>
            <div className="preview-caption">BLIND 1–10 RANKING · AI EVALUATES</div>
          </div>

          <div className="special-card-body">
            <h2 className="font-display" style={{ margin: '0 0 6px', fontSize: '1.35rem' }}>
              Blind 1–10 Ranking
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 14px' }}>
              Lock 10 mystery ODI Legends into ranks #1–#10 without knowing who comes next—AI Judge scores accuracy at
              the end!
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Link to="/create?mode=blind_rank" className="btn btn-primary" style={{ flex: 1, minWidth: 130, fontSize: '0.82rem', padding: '9px 12px' }}>
                <Users size={15} /> Multiplayer
              </Link>
              <Link to="/special/blind-rank" className="btn btn-secondary" style={{ flex: 1, minWidth: 130, fontSize: '0.82rem', padding: '9px 12px' }}>
                <Bot size={15} /> Solo vs AI
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
