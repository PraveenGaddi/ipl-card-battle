import { ATTRIBUTES } from '../utils/constants.js';
import { BowlerStrikeSticker } from '../components/CricketStickers.jsx';

export function RulesPage() {
  return (
    <div className="container" style={{ maxWidth: 860, margin: '32px auto' }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="page-hero-banner" style={{ marginBottom: 0 }}>
          <div>
            <span className="badge badge-gold">Official Game Guide</span>
            <h1 className="font-display" style={{ margin: '8px 0 6px' }}>How to Play Cricket Card Battle</h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              An ODI cricket trump-card battle using 84 iconic international ODI cricketer cards (ODI career stats
              through 2026).
            </p>
          </div>
          <BowlerStrikeSticker label="Know the Rules!" />
        </div>

        <section>
          <h2>Cricket Cards Battle (Quick Guide)</h2>
          <div className="steps-3-grid">
            <div className="mini-feature">
              <strong style={{ color: 'var(--accent-gold)' }}>1. Deal 10 Cards</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '6px 0 0' }}>
                2–5 players get 10 unique ODI Legend cards. Opponents&apos; cards stay hidden.
              </p>
            </div>
            <div className="mini-feature">
              <strong style={{ color: 'var(--accent-gold)' }}>2. Pick 1 of 14 Stats</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '6px 0 0' }}>
                Highest stat wins—<strong>except Economy, where LOWER wins!</strong> Ties go to a central pot.
              </p>
            </div>
            <div className="mini-feature">
              <strong style={{ color: 'var(--accent-gold)' }}>3. ⚡ Counter &amp; 🔄 Swap (9s)</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: '6px 0 0' }}>
                Each player gets 1 Counter (change stat) &amp; 1 Swap (2nd card to top) per match (+3s extension).
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2>Special Modes (Quick Rules)</h2>
          <div className="steps-3-grid">
            <div className="mini-feature">
              <strong style={{ color: '#fcd34d' }}>🃏 Cricket Teen Patti (5 Rounds)</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', margin: '6px 0 0' }}>
                Draw &amp; swap to collect <strong>1 Batter + 1 All-rounder + 1 Bowler from 1 Country</strong>, then hit{' '}
                <strong>SHOW</strong>! Approved: +100 pts (2nd: +50). Rejected: -50 pts.
              </p>
            </div>
            <div className="mini-feature">
              <strong style={{ color: '#7dd3fc' }}>📊 Blind 1–10 Ranking</strong>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', margin: '6px 0 0' }}>
                Lock 10 mystery players into ranks <strong>#1 (Highest) to #10 (Lowest)</strong> without seeing who
                comes next. AI Judge scores accuracy out of 100!
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2>The 14 ODI Career Attributes</h2>
          <div className="rules-summary-grid">
            {ATTRIBUTES.map((attr) => (
              <div key={attr.key} className="mini-feature">
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', fontWeight: 700 }}>{attr.category}</div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>{attr.label}</div>
                {attr.lowerWins && (
                  <div style={{ fontSize: '0.75rem', color: '#6ee7b7', marginTop: 2 }}>Lower value wins!</div>
                )}
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 12 }}>
            Note: Special Card badges (<strong>WILDCARD LEGEND</strong>, <strong>HOTSHOT</strong>, <strong>LEGEND</strong>) and rarity tiers are collectible—stats marked <strong>N/A</strong> (e.g., Economy for non-bowlers) lose to any verified stat.
          </p>
        </section>

        <section>
          <h2>Tie-Break Rules</h2>
          <div className="alert alert-info">
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
              <li>If two or more players tie for the best value, all cards from that round stay in a <strong>central pot</strong>.</li>
              <li>Only the tied players compete in the tie-break round using the <strong>same attribute</strong>.</li>
              <li>Whoever wins the tie-break collects the entire central pot plus the new tie-break cards.</li>
              <li>If a tied player runs out of cards during a tie-break, they are eliminated while their played card remains in the pot.</li>
              <li>If all tied players run out simultaneously, the pot is awarded deterministically by International experience (Matches).</li>
            </ul>
          </div>
        </section>

        <section>
          <h2>Disconnect &amp; Reconnection Policy</h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            If a player accidentally disconnects, their deck and seat are preserved for <strong>60 seconds</strong> so they can
            rejoin seamlessly. If they do not reconnect within 60 seconds, they are forfeited and their remaining cards are
            retired from the match (never transferred to opponents).
          </p>
        </section>
      </div>
    </div>
  );
}
