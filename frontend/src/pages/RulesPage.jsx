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
              An ODI cricket trump-card battle using 200 popular international ODI cricketer cards (ODI career stats
              through 2026).
            </p>
          </div>
          <BowlerStrikeSticker label="Know the Rules!" />
        </div>

        <section>
          <h2>Step-by-Step Gameplay</h2>
          <ol style={{ color: 'var(--text-secondary)', paddingLeft: 20, lineHeight: 1.8 }}>
            <li><strong>Login as Guest:</strong> Enter your display name (no registration or password required).</li>
            <li><strong>Create or join a room:</strong> Rooms support 2 to 5 players via 6-character Room ID or invite link.</li>
            <li><strong>Wait in the lobby:</strong> The host starts the match once at least 2 players have joined.</li>
            <li><strong>Card distribution:</strong> The server shuffles all 200 cards and deals 10 unique cards to each player.</li>
            <li><strong>Choose an attribute:</strong> You have 60 seconds on your turn to pick 1 of the 12 international stats on your top card.</li>
            <li><strong>Sequential reveal:</strong> Players&apos; top cards reveal one-by-one with live voice commentary.</li>
            <li><strong>Winner calculation:</strong> Highest value wins for all stats—<strong>except Economy, where the LOWER value wins!</strong> Best Bowling compares wickets taken first, then fewer runs conceded.</li>
            <li><strong>Collect cards:</strong> All played cards go to the bottom of the winner&apos;s deck.</li>
            <li><strong>Elimination &amp; Round Limits:</strong> Players reaching 0 cards are eliminated (spectator + chat mode). 3-player matches cap at <strong>60 rounds</strong>, 4-player at <strong>70 rounds</strong>, and 5-player at <strong>75 rounds</strong>—ranking active players by most cards held!</li>
            <li><strong>⚡ Counter-Challenge &amp; 🔄 Card Swap (5s Pre-Reveal Window):</strong> Every player starts with <strong>1 Counter Token</strong> and <strong>1 Swap Token</strong> per match. During the 5-second window after an attribute is picked (disabled in Tie-Breaks):
              <ul style={{ marginTop: 6, paddingLeft: 18 }}>
                <li><strong>⚡ Counter-Challenge:</strong> Non-callers can spend their Counter Token to switch the round&apos;s attribute to any other stat.</li>
                <li><strong>🔄 Card Swap:</strong> Any active player with at least 2 cards can spend their Swap Token to send their top card to the bottom and bring their <strong>2nd card</strong> to the top.</li>
                <li>Using either token extends the window once by <strong>+3 seconds</strong> so other players can react fairly.</li>
              </ul>
            </li>
          </ol>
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
