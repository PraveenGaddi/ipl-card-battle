import { HiddenCardBack } from './PlayerCard.jsx';

export function OpponentPanel({ player, lobbyPlayer, isCurrentTurn }) {
  const isConnected = lobbyPlayer ? lobbyPlayer.connected : true;

  return (
    <div
      className={`opponent-panel ${isCurrentTurn ? 'active-turn' : ''} ${
        player.eliminated ? 'eliminated' : ''
      }`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <strong style={{ fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {player.name}
        </strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {!player.eliminated && player.counterTokens > 0 && (
            <span className="badge badge-gold" title="Has 1 Counter-Challenge Token">
              ⚡{player.counterTokens}
            </span>
          )}
          {!player.eliminated && player.swapTokens > 0 && (
            <span className="badge badge-blue" title="Has 1 Card Swap Token">
              🔄{player.swapTokens}
            </span>
          )}
          {player.eliminated ? (
            <span className="badge badge-red">Eliminated</span>
          ) : !isConnected ? (
            <span className="badge badge-red">Disconnected</span>
          ) : isCurrentTurn ? (
            <span className="badge badge-gold">Turn</span>
          ) : (
            <span className="badge badge-green">Online</span>
          )}
        </div>
      </div>

      <HiddenCardBack
        label={player.eliminated ? 'Out of Match' : 'Hidden Deck'}
        count={player.cardCount}
      />
    </div>
  );
}
