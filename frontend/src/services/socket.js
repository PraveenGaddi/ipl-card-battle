import { io } from 'socket.io-client';
import { getServerUrl } from './api.js';

let socketInstance = null;
let currentToken = null;

export function getSocket(sessionToken) {
  if (socketInstance && currentToken === sessionToken) {
    return socketInstance;
  }
  if (socketInstance) {
    socketInstance.disconnect();
  }
  currentToken = sessionToken;
  socketInstance = io(getServerUrl(), {
    auth: { sessionToken },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    currentToken = null;
  }
}

export function emitWithAck(socket, event, payload = {}, timeoutMs = 4000) {
  return new Promise((resolve) => {
    if (!socket) {
      resolve({ ok: false, error: 'No socket connection' });
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve({ ok: false, error: 'Request timed out' });
      }
    }, timeoutMs);

    socket.emit(event, payload, (response) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(response || { ok: false, error: 'No response from server' });
      }
    });
  });
}
