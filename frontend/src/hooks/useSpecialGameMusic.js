import { useEffect } from 'react';
import { audioService } from '../services/audioService.js';

export function useSpecialGameMusic() {
  useEffect(() => {
    audioService.startAmbientMusic();

    const resumeOnGesture = () => {
      if (audioService.ambientCtx?.state === 'suspended') {
        audioService.ambientCtx.resume().catch(() => {});
      } else if (!audioService.ambientTimer) {
        audioService.startAmbientMusic();
      }
    };

    window.addEventListener('pointerdown', resumeOnGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', resumeOnGesture);
      audioService.stopAmbientMusic();
    };
  }, []);
}
