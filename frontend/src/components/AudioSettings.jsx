import { useEffect, useState } from 'react';
import { Volume2, VolumeX, SlidersHorizontal, X } from 'lucide-react';
import { audioService } from '../services/audioService.js';

export function AudioSettings() {
  const [prefs, setPrefs] = useState(() => audioService.getPrefs());
  const [open, setOpen] = useState(false);

  useEffect(() => audioService.subscribe(setPrefs), []);

  function toggleMute() {
    audioService.unlockAudio();
    audioService.updatePrefs({ muted: !prefs.muted });
  }

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
      <button
        type="button"
        className="btn btn-secondary"
        style={{ padding: '6px 10px', fontSize: '0.82rem' }}
        onClick={toggleMute}
        title={prefs.muted ? 'Unmute Audio' : 'Mute Audio'}
        aria-label={prefs.muted ? 'Unmute Audio' : 'Mute Audio'}
      >
        {prefs.muted ? <VolumeX size={16} color="#fca5a5" /> : <Volume2 size={16} color="#6ee7b7" />}
      </button>

      <button
        type="button"
        className="btn btn-secondary"
        style={{ padding: '6px 10px', fontSize: '0.82rem' }}
        onClick={() => {
          audioService.unlockAudio();
          setOpen((v) => !v);
        }}
        title="Audio & Commentary Settings"
        aria-label="Audio Settings"
      >
        <SlidersHorizontal size={15} />
      </button>

      {open && (
        <div
          className="panel"
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            right: 0,
            width: 280,
            maxWidth: 'calc(100vw - 24px)',
            padding: 16,
            zIndex: 90,
            boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <strong style={{ fontSize: '0.95rem' }}>Broadcast Audio</strong>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '4px 6px' }}
              onClick={() => setOpen(false)}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.86rem' }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <span>Master Mute</span>
              <input
                type="checkbox"
                checked={prefs.muted}
                onChange={(e) => audioService.updatePrefs({ muted: e.target.checked })}
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <span>Voice Commentary</span>
              <input
                type="checkbox"
                checked={prefs.voiceEnabled}
                onChange={(e) => audioService.updatePrefs({ voiceEnabled: e.target.checked })}
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <span>Sound Effects</span>
              <input
                type="checkbox"
                checked={prefs.sfxEnabled}
                onChange={(e) => audioService.updatePrefs({ sfxEnabled: e.target.checked })}
              />
            </label>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, color: 'var(--text-secondary)' }}>
                <span>Voice Volume</span>
                <span>{Math.round(prefs.voiceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={prefs.voiceVolume}
                onChange={(e) => audioService.updatePrefs({ voiceVolume: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, color: 'var(--text-secondary)' }}>
                <span>Effects Volume</span>
                <span>{Math.round(prefs.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={prefs.sfxVolume}
                onChange={(e) => audioService.updatePrefs({ sfxVolume: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
