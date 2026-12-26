import { ATTRIBUTES } from '../utils/constants.js';
import { BowlerStrikeSticker } from '../components/CricketStickers.jsx';

export function RulesPage() {
  return (
    <div className="container" style={{ maxWidth: 860, margin: '32px auto' }}>
      <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="page-hero-banner" style={{ marginBottom: 0 }}>
          <div>
            <span className="badge badge-gold">Official Game Guide</span>
            <h1 className="font-display" style={{ margin: '8px 0 6px' }}>How to Play IPL Card Battle</h1>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              A classic cricket trump-card battle using 200 real IPL cricketer cards with career statistics up to IPL 2026.
            </p>
          </div>
          <BowlerStrikeSticker label="Know the Rules!" />
        </div>

        <section>
          <h2>Step-by-Step Gameplay</h2>
          <ol style={{ color: 'var(--text-secondary)', paddingLeft: 20, lineHeight: 1.8 }}>
            <li><strong>Enter your display name:</strong> No registration or password required.</li>
            <li><strong>Create or join a room:</strong> Rooms support 2 to 5 players via Room ID or invite link.</li>
            <li><strong>Wait in the lobby:</strong> The host starts the match once at least 2 players have joined.</li>
            <li><strong>Card distribution:</strong> The server shuffles all 200 cards and deals 10 unique cards to each player.</li>
            <li><strong>Choose an attribute:</strong> A random player goes first and picks 1 of the 11 IPL stats on their top card.</li>
            <li><strong>Simultaneous reveal:</strong> All active players&apos; top cards are revealed together.</li>
            <li><strong>Highest value wins:</strong> The player with the highest verified stat wins the round.</li>
            <li><strong>Collect cards:</strong> All played cards go to the bottom of the winner&apos;s deck.</li>
            <li><strong>Elimination:</strong> Any player reaching 0 cards is eliminated from the match.</li>
            <li><strong>Champion &amp; Round Limits:</strong> Last player remaining wins! To keep multiplayer matches brisk, 3-player matches cap at <strong>60 rounds</strong>, 4-player matches at <strong>70 rounds</strong>, and 5-player matches at <strong>75 rounds</strong>—if the limit is reached, players are ranked by most cards held.</li>
          </ol>
        </section>

        <section>
          <h2>The 11 Comparison Attributes</h2>
          <div className="rules-summary-grid">
            {ATTRIBUTES.map((attr) => (
              <div key={attr.key} className="mini-feature">
                <div style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', fontWeight: 700 }}>{attr.category}</div>
                <div style={{ fontWeight: 700, marginTop: 2 }}>{attr.label}</div>
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 12 }}>
            Note: Rarity (Common, Rare, Epic, Legendary) is purely collectible and never boosts a card&apos;s stats.
            Stats marked <strong>N/A</strong> were unavailable in verified public IPL 2026 records and lose to any verified number.
          </p>
        </section>

        <section>
          <h2>Tie-Break Rules</h2>
          <div className="alert alert-info">
            <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
              <li>If two or more players tie for the highest value, all cards from that round stay in a <strong>central pot</strong>.</li>
              <li>Only the tied players compete in the tie-break round using the <strong>same attribute</strong>.</li>
              <li>Whoever wins the tie-break collects the entire central pot plus the new tie-break cards.</li>
              <li>If a tied player runs out of cards during a tie-break, they are eliminated while their played card remains in the pot.</li>
              <li>If all tied players run out simultaneously, the pot is awarded deterministically by IPL experience (Matches).</li>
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
