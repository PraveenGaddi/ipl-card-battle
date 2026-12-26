import { useCallback, useState } from 'react';
import { api } from '../services/api.js';

const STORAGE_KEY = 'ipl_battle_guest_session';

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function useGuestSession() {
  const [session, setSession] = useState(() => readStoredSession());
  const [loading, setLoading] = useState(false);

  const ensureSession = useCallback(async (displayName) => {
    setLoading(true);
    try {
      const existing = readStoredSession();
      const data = await api.createOrRefreshSession(displayName, existing?.sessionToken || null);
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  return { session, loading, ensureSession, clearSession };
}
