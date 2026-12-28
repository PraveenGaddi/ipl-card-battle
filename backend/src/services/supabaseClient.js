import { createClient } from '@supabase/supabase-js';
import { config } from '../config/env.js';

let client = null;

function normalizeSupabaseUrl(raw) {
  if (!raw) return '';
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return raw.trim().replace(/\/+$/, '');
  }
}

export function getSupabaseClient() {
  if (client) return client;
  const cleanUrl = normalizeSupabaseUrl(config.supabaseUrl);
  if (!cleanUrl || !config.supabaseServiceRoleKey) {
    return null;
  }
  client = createClient(cleanUrl, config.supabaseServiceRoleKey.trim(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export function isSupabaseEnabled() {
  return Boolean(config.supabaseUrl && config.supabaseServiceRoleKey);
}

export async function saveFinishedMatch({
  roomId,
  gameMode,
  winnerName,
  playerCount,
  totalRounds = 0,
  players = [],
}) {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, skipped: true };

  try {
    const { error: matchErr } = await sb.from('match_history').insert({
      room_id: roomId,
      game_mode: gameMode,
      winner_name: winnerName || 'Champion',
      player_count: playerCount,
      total_rounds: totalRounds,
      players_json: players,
    });
    if (matchErr) {
      console.error('[Supabase match_history]', matchErr.message);
      return { ok: false, error: matchErr.message };
    }

    for (const p of players) {
      if (!p?.name) continue;
      const { data: existing } = await sb
        .from('leaderboard_stats')
        .select('matches_played, wins, total_points')
        .eq('player_name', p.name)
        .maybeSingle();

      const nextPlayed = (existing?.matches_played || 0) + 1;
      const nextWins = (existing?.wins || 0) + (p.isWinner ? 1 : 0);
      const nextPts = (existing?.total_points || 0) + (Number(p.points) || 0);

      const { error: lbErr } = await sb.from('leaderboard_stats').upsert(
        {
          player_name: p.name,
          matches_played: nextPlayed,
          wins: nextWins,
          total_points: nextPts,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'player_name' }
      );
      if (lbErr) {
        console.error('[Supabase leaderboard_stats]', lbErr.message);
      }
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unknown error' };
  }
}

export async function saveArcadeScore({ playerName, gameKey, score }) {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, skipped: true };
  try {
    const { error } = await sb.from('arcade_high_scores').insert({
      player_name: playerName,
      game_key: gameKey,
      score: Number(score) || 0,
    });
    if (error) {
      console.error('[Supabase arcade_high_scores]', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unknown error' };
  }
}

export async function saveFeedback({ playerName, message }) {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, skipped: true };
  try {
    const { error } = await sb.from('user_feedback').insert({
      player_name: playerName,
      message,
    });
    if (error) {
      console.error('[Supabase user_feedback]', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unknown error' };
  }
}

export async function getLeaderboardData() {
  const sb = getSupabaseClient();
  if (!sb) {
    return {
      enabled: false,
      totalMatches: 0,
      leaderboard: [],
      recentMatches: [],
      higherLowerTop: [],
      blindRankTop: [],
    };
  }

  try {
    const [lbRes, recentRes, countRes, hlRes, brRes] = await Promise.all([
      sb
        .from('leaderboard_stats')
        .select('player_name, matches_played, wins, total_points')
        .order('wins', { ascending: false })
        .order('total_points', { ascending: false })
        .limit(15),
      sb
        .from('match_history')
        .select('id, room_id, game_mode, winner_name, player_count, total_rounds, created_at')
        .order('created_at', { ascending: false })
        .limit(10),
      sb.from('match_history').select('id', { count: 'exact', head: true }),
      sb
        .from('arcade_high_scores')
        .select('player_name, score, created_at')
        .eq('game_key', 'higher_lower')
        .order('score', { ascending: false })
        .limit(10),
      sb
        .from('arcade_high_scores')
        .select('player_name, score, created_at')
        .eq('game_key', 'blind_rank_solo')
        .order('score', { ascending: false })
        .limit(10),
    ]);

    return {
      enabled: true,
      totalMatches: countRes?.count || 0,
      leaderboard: lbRes?.data || [],
      recentMatches: recentRes?.data || [],
      higherLowerTop: hlRes?.data || [],
      blindRankTop: brRes?.data || [],
    };
  } catch {
    return {
      enabled: false,
      totalMatches: 0,
      leaderboard: [],
      recentMatches: [],
      higherLowerTop: [],
      blindRankTop: [],
    };
  }
}
