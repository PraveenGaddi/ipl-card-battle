import { useEffect, useRef } from 'react';
import { audioService } from '../services/audioService.js';
import { ATTRIBUTE_LABELS } from '../utils/constants.js';

function attrSpeechLabel(key) {
  if (key === 'overallRating') return 'Overall Rating';
  return ATTRIBUTE_LABELS[key] || key;
}

export function useGameAudio({
  socket,
  session,
  match,
  secondsLeft,
  revealPhase,
  revealedCount,
  orderedRevealed,
}) {
  const mountedAtRef = useRef(Date.now());
  const playersByIdRef = useRef(new Map());
  const lastTimerTriggerRef = useRef('');

  useEffect(() => {
    if (match?.players) {
      const map = new Map();
      for (const p of match.players) map.set(p.id, p);
      playersByIdRef.current = map;
    }
  }, [match?.players]);

  useEffect(() => {
    const unlock = () => audioService.unlockAudio();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    return () => {
      audioService.stopAll();
    };
  }, []);

  // Name-based match events (never uses "you"/"your")
  useEffect(() => {
    if (!socket || !session?.sessionId) return undefined;

    const onGameStarted = (payload) => {
      const key = `game_started:${payload?.roundNumber || 1}`;
      audioService.playSfx('crowd', { dedupeKey: key });
      audioService.speak('The match has started!', { priority: 'high', dedupeKey: key, interrupt: true });
    };

    const onCategorySelected = (payload) => {
      const key = `cat:${payload.roundNumber}:${payload.attribute}`;
      const playerName = playersByIdRef.current.get(payload.playerId)?.name || 'Player';
      const label = attrSpeechLabel(payload.attribute);
      audioService.playSfx('select', { dedupeKey: key });
      audioService.speak(`${playerName} selected ${label}!`, {
        priority: 'high',
        dedupeKey: key,
        interrupt: true,
      });
    };

    const onPlayerEliminated = (payload) => {
      const key = `elim:${payload.playerId}`;
      audioService.playSfx('elimination', { dedupeKey: key });
      audioService.speak(`${payload.playerName} has been eliminated!`, { priority: 'high', dedupeKey: key });
    };

    const onGameFinished = (payload) => {
      const key = `finish:${payload.winnerId}`;
      const isMe = payload.winnerId === session.sessionId;
      const winnerName = playersByIdRef.current.get(payload.winnerId)?.name || 'Champion';

      audioService.playSfx(isMe ? 'final_win' : 'defeat', { dedupeKey: key });
      audioService.speak(`Congratulations ${winnerName}! ${winnerName} is the winner! What a fantastic match!`, {
        priority: 'high',
        dedupeKey: key,
        interrupt: true,
      });
    };

    const onCounterTriggered = (payload) => {
      const key = `counter:${payload.playerId}:${payload.newAttribute}:${Date.now()}`;
      const newLabel = attrSpeechLabel(payload.newAttribute);
      audioService.playSfx('ting', { dedupeKey: key });
      audioService.speak(`Counter-Challenge! ${payload.playerName} switched the attribute to ${newLabel}!`, {
        priority: 'high',
        dedupeKey: key,
        interrupt: true,
      });
    };

    const onCardSwapped = (payload) => {
      const key = `swap:${payload.playerId}:${Date.now()}`;
      audioService.playSfx('flip', { dedupeKey: key });
      audioService.speak(`${payload.playerName} swapped their top card!`, {
        priority: 'high',
        dedupeKey: key,
        interrupt: true,
      });
    };

    socket.on('game_started', onGameStarted);
    socket.on('category_selected', onCategorySelected);
    socket.on('counter_triggered', onCounterTriggered);
    socket.on('card_swapped', onCardSwapped);
    socket.on('player_eliminated', onPlayerEliminated);
    socket.on('game_finished', onGameFinished);

    return () => {
      socket.off('game_started', onGameStarted);
      socket.off('category_selected', onCategorySelected);
      socket.off('counter_triggered', onCounterTriggered);
      socket.off('card_swapped', onCardSwapped);
      socket.off('player_eliminated', onPlayerEliminated);
      socket.off('game_finished', onGameFinished);
    };
  }, [socket, session?.sessionId]);

  // Turn announcement ONLY when revealPhase is 'idle' and status is not 'challenge_window'
  useEffect(() => {
    if (!match || match.status === 'finished' || match.status === 'challenge_window' || !match.roundId) return;
    if (revealPhase !== 'idle') return;

    const key = `turn_idle:${match.roundId}`;
    const playerName = playersByIdRef.current.get(match.currentTurnPlayerId)?.name || 'Player';

    audioService.playSfx('turn', { dedupeKey: key });
    audioService.speak(`${playerName} is choosing the attribute!`, { priority: 'normal', dedupeKey: key });
  }, [match, revealPhase]);

  // Sequential per-card reveal commentary (name-based only)
  useEffect(() => {
    const lastRes = match?.lastRoundResult;
    if (!lastRes || revealPhase !== 'revealing' || revealedCount <= 0) return;

    const entry = orderedRevealed?.[revealedCount - 1];
    if (!entry) return;

    const key = `seq_card:${lastRes.roundId}:${entry.playerId}`;
    const label = attrSpeechLabel(lastRes.attribute);
    const valText =
      lastRes.attribute === 'overallRating'
        ? `${entry.card.rarity} rating`
        : lastRes.attribute === 'bestBowling'
          ? `Best Bowling ${entry.value || 'unavailable'}`
          : `${entry.value ?? 0} ${label}`;

    audioService.playSfx('card_flip', { dedupeKey: `${key}:flip` });
    setTimeout(() => audioService.playSfx('card_reveal', { dedupeKey: `${key}:rev` }), 140);

    const line = `${entry.playerName}'s card is ${entry.card.name}, ${valText}.`;
    audioService.speak(line, { priority: 'normal', dedupeKey: key, interrupt: true });
  }, [revealPhase, revealedCount, orderedRevealed, match?.lastRoundResult]);

  // Countdown phase before winner announcement (cards hidden, 3-2-1)
  useEffect(() => {
    const lastRes = match?.lastRoundResult;
    if (!lastRes || revealPhase !== 'countdown') return;

    const key = `seq_cd:${lastRes.roundId}`;
    audioService.playSfx('countdown', { dedupeKey: key });
    audioService.speak('And the winner is...', { priority: 'high', dedupeKey: key, interrupt: true });
  }, [revealPhase, match?.lastRoundResult]);

  // Winner / Tie spotlight announcement (name-based + exact stat margin)
  useEffect(() => {
    const lastRes = match?.lastRoundResult;
    if (!lastRes || revealPhase !== 'spotlight') return;

    const key = `seq_spot:${lastRes.roundId}`;
    if (lastRes.outcome === 'tie') {
      audioService.playSfx('tie', { dedupeKey: key });
      audioService.speak("It's a tie! The tie-break round begins!", {
        priority: 'high',
        dedupeKey: key,
        interrupt: true,
      });
      return;
    }

    audioService.playSfx('round_win', { dedupeKey: key });
    setTimeout(() => audioService.playSfx('card_collect', { dedupeKey: `${key}:collect` }), 350);

    const label = attrSpeechLabel(lastRes.attribute);
    let reasonPhrase = '';

    if (lastRes.attribute === 'overallRating') {
      const winnerEntry = lastRes.revealed?.find((r) => r.playerId === lastRes.winnerId);
      reasonPhrase = winnerEntry
        ? `on Overall Rating with a ${winnerEntry.card?.rarity || ''} card`
        : 'on Overall Rating';
    } else if (lastRes.attribute === 'bestBowling') {
      const winnerEntry = lastRes.revealed?.find((r) => r.playerId === lastRes.winnerId);
      reasonPhrase = winnerEntry?.value ? `with Best Bowling of ${winnerEntry.value}` : '';
    } else if (lastRes.attribute === 'economy') {
      const winnerEntry = lastRes.revealed?.find((r) => r.playerId === lastRes.winnerId);
      const others = lastRes.revealed?.filter((r) => r.playerId !== lastRes.winnerId && typeof r.value === 'number') || [];
      if (typeof winnerEntry?.value === 'number' && others.length > 0) {
        const bestOther = Math.min(...others.map((o) => o.value));
        const diff = Number((bestOther - winnerEntry.value).toFixed(2));
        if (diff > 0) {
          reasonPhrase = `with ${diff} lower Economy`;
        }
      }
    } else if (lastRes.revealed?.length >= 2) {
      const winnerEntry = lastRes.revealed.find((r) => r.playerId === lastRes.winnerId);
      const others = lastRes.revealed.filter((r) => r.playerId !== lastRes.winnerId);
      const runnerUpVal = Math.max(...others.map((o) => (typeof o.value === 'number' ? o.value : 0)));
      const winVal = typeof winnerEntry?.value === 'number' ? winnerEntry.value : 0;
      const diff = Number((winVal - runnerUpVal).toFixed(2));
      if (diff > 0) {
        reasonPhrase = `with ${diff.toLocaleString()} more ${label}`;
      }
    }

    const winLine = `${lastRes.winnerName} is the winner ${reasonPhrase}!`.replace(/\s+/g, ' ');
    audioService.speak(winLine, {
      priority: 'high',
      dedupeKey: key,
      interrupt: true,
    });
  }, [revealPhase, match?.lastRoundResult]);

  // 60-second timer audio sequence (strictly 1 trigger per second per roundId, no overlapping ting)
  useEffect(() => {
    if (!match || match.status === 'finished' || match.status === 'challenge_window' || !match.roundId) return;
    if (revealPhase !== 'idle') return;
    if (Date.now() - mountedAtRef.current < 300) return;

    const roundId = match.roundId;
    const secKey = `timer:${roundId}:${secondsLeft}`;
    if (lastTimerTriggerRef.current === secKey) return;
    lastTimerTriggerRef.current = secKey;

    if (secondsLeft >= 6 && secondsLeft <= 10) {
      audioService.playSfx('tick', { dedupeKey: secKey, volumeScale: 0.45 });
      if (secondsLeft === 10) {
        audioService.speak('10 seconds remaining!', { priority: 'low', dedupeKey: secKey });
      }
    } else if (secondsLeft === 5) {
      // Ting-ting warning ONLY when timer is hanging up (5 seconds left)
      audioService.playSfx('ting', { dedupeKey: secKey });
    } else if (secondsLeft === 3 || secondsLeft === 2 || secondsLeft === 1) {
      audioService.playSfx('countdown', { dedupeKey: secKey });
    } else if (secondsLeft === 0) {
      audioService.playSfx('timeout', { dedupeKey: secKey });
    }
  }, [match, secondsLeft, revealPhase]);
}
