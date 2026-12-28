const PREFS_KEY = 'ipl_battle_audio_prefs';

const DEFAULT_PREFS = {
  muted: false,
  voiceEnabled: true,
  sfxEnabled: true,
  voiceVolume: 0.9,
  sfxVolume: 0.7,
};

const PRIORITY_RANK = {
  low: 1,
  normal: 2,
  high: 3,
};

function readPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

class AudioService {
  constructor() {
    this.prefs = readPrefs();
    this.listeners = new Set();
    this.speechQueue = [];
    this.isSpeaking = false;
    this.currentPriority = 0;
    this.dedupeKeys = new Set();
    this.audioCache = new Map();
    this.unlocked = false;
    this.preferredVoice = null;
    this.ambientCtx = null;
    this.ambientGain = null;
    this.ambientTimer = null;
    this.ambientStep = 0;

    this.initVoiceSelection();
  }

  initVoiceSelection() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      this.preferredVoice =
        voices.find((v) => v.lang === 'en-IN') ||
        voices.find((v) => v.lang === 'en-GB') ||
        voices.find((v) => v.lang?.startsWith('en')) ||
        voices[0] ||
        null;
    };
    pickVoice();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getPrefs() {
    return { ...this.prefs };
  }

  updatePrefs(partial) {
    this.prefs = { ...this.prefs, ...partial };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(this.prefs));
    } catch {
      // Ignore storage quota errors
    }
    if (this.prefs.muted || !this.prefs.voiceEnabled) {
      this.clearSpeech();
    }
    if (this.ambientGain && this.ambientCtx) {
      const targetGain = this.prefs.muted || !this.prefs.sfxEnabled ? 0 : 0.22 * this.prefs.sfxVolume;
      this.ambientGain.gain.setTargetAtTime(targetGain, this.ambientCtx.currentTime, 0.08);
    }
    for (const fn of this.listeners) {
      fn(this.getPrefs());
    }
  }

  unlockAudio() {
    if (this.unlocked) return;
    this.unlocked = true;
    // Touch speechSynthesis & a silent audio element on user gesture for mobile Safari/Chrome
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume?.();
      }
    } catch {
      // Safe no-op
    }
  }

  markSeen(key) {
    if (!key) return true;
    if (this.dedupeKeys.has(key)) return false;
    this.dedupeKeys.add(key);
    if (this.dedupeKeys.size > 500) {
      const first = this.dedupeKeys.values().next().value;
      this.dedupeKeys.delete(first);
    }
    return true;
  }

  playSfx(name, { dedupeKey = null, volumeScale = 1 } = {}) {
    if (dedupeKey && !this.markSeen(`sfx:${dedupeKey}`)) return;
    if (this.prefs.muted || !this.prefs.sfxEnabled || this.prefs.sfxVolume <= 0) return;
    if (typeof Audio === 'undefined') return;

    try {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      const src = `${base}/sounds/${name}.wav`;
      let template = this.audioCache.get(src);
      if (!template) {
        template = new Audio(src);
        template.preload = 'auto';
        this.audioCache.set(src, template);
      }
      const instance = template.cloneNode();
      instance.volume = Math.max(0, Math.min(1, this.prefs.sfxVolume * volumeScale));
      const playPromise = instance.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore autoplay restriction until user interacts
        });
      }
    } catch {
      // Graceful fallback if audio unsupported
    }
  }

  speak(text, { priority = 'normal', dedupeKey = null, interrupt = false } = {}) {
    if (!text) return;
    if (dedupeKey && !this.markSeen(`voice:${dedupeKey}`)) return;
    if (this.prefs.muted || !this.prefs.voiceEnabled || this.prefs.voiceVolume <= 0) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const rank = PRIORITY_RANK[priority] || PRIORITY_RANK.normal;

    if (interrupt) {
      this.speechQueue = [];
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
      this.isSpeaking = false;
    } else if (rank >= PRIORITY_RANK.high) {
      // High-priority commentary clears any queued low-priority items
      this.speechQueue = this.speechQueue.filter((item) => item.rank >= PRIORITY_RANK.normal);
      if (this.isSpeaking && this.currentPriority < PRIORITY_RANK.high) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        this.isSpeaking = false;
      }
    }

    // Do not let low-priority warnings pile up if higher speech is already queued
    if (rank === PRIORITY_RANK.low && (this.isSpeaking || this.speechQueue.length > 0)) {
      return;
    }

    this.speechQueue.push({ text, rank });
    this.speechQueue.sort((a, b) => b.rank - a.rank);
    this.pumpSpeechQueue();
  }

  pumpSpeechQueue() {
    if (this.isSpeaking || this.speechQueue.length === 0) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const next = this.speechQueue.shift();
    this.isSpeaking = true;
    this.currentPriority = next.rank;

    try {
      const utterance = new SpeechSynthesisUtterance(next.text);
      if (this.preferredVoice) utterance.voice = this.preferredVoice;
      utterance.lang = this.preferredVoice?.lang || 'en-IN';
      utterance.volume = Math.max(0, Math.min(1, this.prefs.voiceVolume));
      utterance.rate = 1.1;
      utterance.pitch = 1.0;

      const finish = () => {
        this.isSpeaking = false;
        this.currentPriority = 0;
        this.pumpSpeechQueue();
      };

      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    } catch {
      this.isSpeaking = false;
      this.currentPriority = 0;
    }
  }

  clearSpeech() {
    this.speechQueue = [];
    this.isSpeaking = false;
    this.currentPriority = 0;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  startAmbientMusic() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || this.ambientTimer) return;

    try {
      if (!this.ambientCtx) {
        this.ambientCtx = new AudioCtx();
      }
      if (this.ambientCtx.state === 'suspended') {
        this.ambientCtx.resume().catch(() => {});
      }

      const masterGain = this.ambientCtx.createGain();
      const targetGain = this.prefs.muted || !this.prefs.sfxEnabled ? 0 : 0.22 * this.prefs.sfxVolume;
      masterGain.gain.setValueAtTime(targetGain, this.ambientCtx.currentTime);

      const filter = this.ambientCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1650, this.ambientCtx.currentTime);

      filter.connect(masterGain);
      masterGain.connect(this.ambientCtx.destination);
      this.ambientGain = masterGain;

      // Upbeat license-free Stadium Card-Battle Groove (Dm - Bb - C - A at ~112 BPM, 16-step loop)
      const melody = [
        587.33, 698.46, 880.0, 698.46, // Dm: D5 F5 A5 F5
        466.16, 587.33, 698.46, 587.33, // Bb: Bb4 D5 F5 D5
        523.25, 659.25, 783.99, 659.25, // C: C5 E5 G5 E5
        440.0, 523.25, 659.25, 523.25, // A: A4 C5 E5 C5
      ];
      const bass = [
        146.83, 146.83, 146.83, 146.83, // D3
        116.54, 116.54, 116.54, 116.54, // Bb2
        130.81, 130.81, 130.81, 130.81, // C3
        110.0, 110.0, 110.0, 110.0, // A2
      ];

      const playGrooveStep = () => {
        if (!this.ambientCtx || !this.ambientGain || this.ambientCtx.state !== 'running') return;
        const step = this.ambientStep % melody.length;
        this.ambientStep += 1;
        const now = this.ambientCtx.currentTime;

        // 1. Uplifting Stadium Synth Pluck
        const melOsc = this.ambientCtx.createOscillator();
        const melGain = this.ambientCtx.createGain();
        melOsc.type = 'triangle';
        melOsc.frequency.setValueAtTime(melody[step], now);
        melGain.gain.setValueAtTime(0.0001, now);
        melGain.gain.exponentialRampToValueAtTime(0.45, now + 0.03);
        melGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
        melOsc.connect(melGain);
        melGain.connect(filter);
        melOsc.start(now);
        melOsc.stop(now + 0.38);

        // 2. Warm Bass Pulse on every 2nd step (quarter-note drive)
        if (step % 2 === 0) {
          const bassOsc = this.ambientCtx.createOscillator();
          const bassGain = this.ambientCtx.createGain();
          bassOsc.type = 'sine';
          bassOsc.frequency.setValueAtTime(bass[step], now);
          bassGain.gain.setValueAtTime(0.0001, now);
          bassGain.gain.exponentialRampToValueAtTime(0.55, now + 0.04);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
          bassOsc.connect(bassGain);
          bassGain.connect(filter);
          bassOsc.start(now);
          bassOsc.stop(now + 0.48);
        }
      };

      playGrooveStep();
      this.ambientTimer = setInterval(playGrooveStep, 270);
    } catch {
      // Ignore Web Audio errors on unsupported browsers
    }
  }

  stopAmbientMusic() {
    if (this.ambientTimer) {
      clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ambientGain && this.ambientCtx) {
      try {
        this.ambientGain.gain.setTargetAtTime(0.0001, this.ambientCtx.currentTime, 0.08);
      } catch {
        // Ignore
      }
    }
    this.ambientStep = 0;
  }

  stopAll() {
    this.clearSpeech();
    this.stopAmbientMusic();
  }
}

export const audioService = new AudioService();
