const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000';

export function getServerUrl() {
  return SERVER_URL.replace(/\/$/, '');
}

async function request(path, options = {}) {
  const res = await fetch(`${getServerUrl()}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  createOrRefreshSession(displayName, sessionToken = null) {
    return request('/api/session', {
      method: 'POST',
      body: JSON.stringify({ displayName, sessionToken }),
    });
  },

  createRoom(sessionToken, gameMode = 'classic') {
    return request('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({ sessionToken, gameMode }),
    });
  },

  getRoomStatus(roomId, sessionToken) {
    return request(`/api/rooms/${encodeURIComponent(roomId)}`, {
      headers: {
        'x-session-token': sessionToken || '',
      },
    });
  },

  getAllCards() {
    return request('/api/cards');
  },

  getFeaturedCards() {
    return request('/api/cards/featured');
  },

  getLeaderboard() {
    return request('/api/leaderboard');
  },

  submitArcadeScore(playerName, gameKey, score) {
    return request('/api/arcade-score', {
      method: 'POST',
      body: JSON.stringify({ playerName, gameKey, score }),
    });
  },

  submitFeedback(playerName, message) {
    return request('/api/feedback', {
      method: 'POST',
      body: JSON.stringify({ playerName, message }),
    });
  },
};
