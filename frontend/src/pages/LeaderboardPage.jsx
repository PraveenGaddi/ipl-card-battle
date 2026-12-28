import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Flame, Layers, Clock } from 'lucide-react';
import { api } from '../services/api.js';

export function LeaderboardPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('winners'); // 'winners' | 'recent' | 'arcade'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getLeaderboard()
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ maxWidth: 920, margin: '28px auto 48px' }}>
      <div className="game-topbar">
        <div>
          <span className="badge badge-gold">
            <Trophy size={13} /> Global Standings
          </span>
          <h1 className="font-display" style={{ margin: '6px 0 0', fontSize: 'clamp(1.8rem, 4vw, 2.5rem)' }}>
            LEADERBOARD &amp; <span style={{ color: 'var(--accent-gold)' }}>MATCH HISTORY</span>
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {data?.totalMatches > 0 && (
            <span className="badge badge-blue">{data.totalMatches} Matches Recorded</span>
          )}
          <Link to="/" className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.84rem' }}>
            Battle Hub
          </Link>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <button
          type="button"
          className={`btn ${tab === 'winners' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('winners')}
        >
          <Trophy size={15} /> Top Winners
        </button>
        <button
          type="button"
          className={`btn ${tab === 'recent' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('recent')}
        >
          <Clock size={15} /> Recent Matches
        </button>
        <button
          type="button"
          className={`btn ${tab === 'arcade' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('arcade')}
        >
          <Flame size={15} /> Arcade High Scores
        </button>
      </div>

      {loading ? (
        <div className="panel" style={{ textAlign: 'center', padding: 32 }}>Loading leaderboard...</div>
      ) : !data?.enabled ? (
        <div className="panel" style={{ textAlign: 'center', padding: 32 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Leaderboard connecting...</div>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Once the Render server restarts with your Supabase keys, all finished matches and high scores will appear here.
          </p>
        </div>
      ) : tab === 'winners' ? (
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {data.leaderboard.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: 20 }}>
              No multiplayer matches completed yet. Play a match to claim #1!
            </div>
          ) : (
            data.leaderboard.map((row, idx) => (
              <div key={row.player_name} className="hub-feed-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={`badge ${idx === 0 ? 'badge-gold' : 'badge-blue'}`}>#{idx + 1}</span>
                  <strong>{row.player_name}</strong>
                </div>
                <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem' }}>
                  <span><strong>{row.wins}</strong> Wins</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{row.matches_played} Played</span>
                  <strong style={{ color: 'var(--accent-gold)' }}>{row.total_points} pts</strong>
                </div>
              </div>
            ))
          )}
        </div>
      ) : tab === 'recent' ? (
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {data.recentMatches.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: 20 }}>
              No recent matches yet.
            </div>
          ) : (
            data.recentMatches.map((m) => (
              <div key={m.id} className="hub-feed-row">
                <div>
                  <strong>{m.winner_name}</strong>{' '}
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                    won {m.game_mode === 'teen_patti' ? 'Cricket Teen Patti' : m.game_mode === 'blind_rank' ? 'Blind 1–10 Rank' : 'Cricket Cards Battle'}
                  </span>
                </div>
                <span className="badge badge-green">{m.player_count}P • {m.total_rounds} rounds</span>
              </div>
            ))
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div className="panel">
            <h3 className="font-display" style={{ margin: '0 0 10px' }}><Flame size={16} color="#10b981" /> Higher or Lower Streaks</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {data.higherLowerTop.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>No streaks recorded yet.</div>
              ) : (
                data.higherLowerTop.map((r, i) => (
                  <div key={`${r.player_name}-${i}`} className="hub-feed-row">
                    <span>#{i + 1} <strong>{r.player_name}</strong></span>
                    <strong style={{ color: '#6ee7b7' }}>{r.score} streak</strong>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel">
            <h3 className="font-display" style={{ margin: '0 0 10px' }}><Layers size={16} color="#38bdf8" /> Blind 1–10 Solo Accuracy</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {data.blindRankTop.length === 0 ? (
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>No Blind 1–10 scores yet.</div>
              ) : (
                data.blindRankTop.map((r, i) => (
                  <div key={`${r.player_name}-${i}`} className="hub-feed-row">
                    <span>#{i + 1} <strong>{r.player_name}</strong></span>
                    <strong style={{ color: 'var(--accent-gold)' }}>{r.score} / 100</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
