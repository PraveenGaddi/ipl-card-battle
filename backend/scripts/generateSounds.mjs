import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOUNDS_DIR = path.join(__dirname, '..', '..', 'frontend', 'public', 'sounds');
fs.mkdirSync(SOUNDS_DIR, { recursive: true });

const SAMPLE_RATE = 22050;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM
  buffer.writeUInt16LE(1, 20); // Linear PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(SOUNDS_DIR, filename), buffer);
}

function synthTone(durationSec, freqFn, envFn = (t, d) => Math.exp((-4 * t) / d), gain = 0.5) {
  const n = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i += 1) {
    const t = i / SAMPLE_RATE;
    const f = typeof freqFn === 'function' ? freqFn(t, durationSec) : freqFn;
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    out[i] = Math.sin(phase) * envFn(t, durationSec) * gain;
  }
  return out;
}

function concatSamples(...arrays) {
  const total = arrays.reduce((acc, a) => acc + a.length, 0);
  const out = new Float32Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

function mixSamples(...arrays) {
  const maxLen = Math.max(...arrays.map((a) => a.length));
  const out = new Float32Array(maxLen);
  for (const a of arrays) {
    for (let i = 0; i < a.length; i += 1) {
      out[i] += a[i];
    }
  }
  return out;
}

function synthNoise(durationSec, envFn, gain = 0.3) {
  const n = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i += 1) {
    const t = i / SAMPLE_RATE;
    const white = Math.random() * 2 - 1;
    lp = lp * 0.88 + white * 0.12; // warm stadium roar filter
    out[i] = lp * envFn(t, durationSec) * gain;
  }
  return out;
}

// 1. Turn notification (clean two-note chime)
writeWav('turn.wav', concatSamples(synthTone(0.11, 587.33), synthTone(0.22, 880)));

// 2. Attribute selection (crisp UI click-pop)
writeWav('select.wav', synthTone(0.09, (t) => 520 + t * 1800, (t, d) => Math.exp((-14 * t) / d), 0.45));

// 3. Clock ticking (subtle short woodblock tick)
writeWav('tick.wav', synthTone(0.045, 950, (t, d) => Math.exp((-22 * t) / d), 0.25));

// 4. Ting ting warning (two quick bright bells)
writeWav(
  'ting.wav',
  concatSamples(
    synthTone(0.14, 1567.98, (t, d) => Math.exp((-8 * t) / d), 0.45),
    new Float32Array(Math.floor(SAMPLE_RATE * 0.04)),
    synthTone(0.18, 1760, (t, d) => Math.exp((-7 * t) / d), 0.5)
  )
);

// 5. Countdown beep (3, 2, 1)
writeWav('countdown.wav', synthTone(0.16, 740, (t, d) => Math.exp((-6 * t) / d), 0.45));

// 6. Timeout buzzer
writeWav('timeout.wav', mixSamples(synthTone(0.45, 220), synthTone(0.45, 233)));

// 7. Card flip (short crisp whoosh)
writeWav('card_flip.wav', synthNoise(0.12, (t, d) => Math.sin((Math.PI * t) / d), 0.45));

// 8. Card reveal (shimmering chord)
writeWav('card_reveal.wav', mixSamples(synthTone(0.28, 523.25), synthTone(0.28, 659.25), synthTone(0.28, 783.99)));

// 9. Card collection (rising sweep)
writeWav('card_collect.wav', concatSamples(synthTone(0.08, 440), synthTone(0.08, 554.37), synthTone(0.14, 659.25)));

// 10. Round victory (bright 3-note fanfare)
writeWav('round_win.wav', concatSamples(synthTone(0.1, 523.25), synthTone(0.1, 659.25), synthTone(0.28, 1046.5)));

// 11. Player elimination (descending two-tone)
writeWav('elimination.wav', concatSamples(synthTone(0.18, 392), synthTone(0.32, 261.63)));

// 12. Tie announcement effect (dramatic tension chord)
writeWav('tie.wav', mixSamples(synthTone(0.35, 440), synthTone(0.35, 622.25)));

// 13. Stadium crowd (warm filtered applause swell)
writeWav('crowd.wav', synthNoise(1.4, (t, d) => Math.sin((Math.PI * t) / d), 0.55));

// 14. Final victory (championship arpeggio + crowd)
writeWav(
  'final_win.wav',
  mixSamples(
    concatSamples(
      synthTone(0.12, 523.25),
      synthTone(0.12, 659.25),
      synthTone(0.12, 783.99),
      synthTone(0.45, 1046.5)
    ),
    synthNoise(0.9, (t, d) => Math.sin((Math.PI * t) / d), 0.35)
  )
);

// 15. Defeat (gentle descending cadence)
writeWav('defeat.wav', concatSamples(synthTone(0.2, 349.23), synthTone(0.2, 311.13), synthTone(0.38, 261.63)));

console.log('Generated 15 royalty-free WAV sound effects in', SOUNDS_DIR);
