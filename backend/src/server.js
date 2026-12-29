import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Server } from 'socket.io';
import { config, getAllowedOrigins } from './config/env.js';
import { RoomManager } from './rooms/roomManager.js';
import { createRoomController } from './controllers/roomController.js';
import { registerSocketHandlers } from './sockets/socketHandler.js';
import { roomActionRateLimiter, sessionRateLimiter } from './middleware/rateLimiter.js';

export function createAppServer() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  const corsOriginValidator = (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin.toLowerCase())) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  };

  app.use(
    cors({
      origin: corsOriginValidator,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '8kb' }));

  const roomManager = new RoomManager();
  const controller = createRoomController(roomManager);

  app.get('/', controller.health);
  app.get('/health', controller.health);
  app.get('/api/meta', controller.getMeta);
  app.get('/api/cards', controller.getAllCards);
  app.get('/api/cards/featured', controller.getFeaturedCards);
  app.get('/api/leaderboard', controller.getLeaderboard);
  app.post('/api/arcade-score', roomActionRateLimiter, controller.postArcadeScore);
  app.post('/api/feedback', roomActionRateLimiter, controller.postFeedback);
  app.post('/api/session', sessionRateLimiter, controller.createSession);
  app.post('/api/rooms', roomActionRateLimiter, controller.createRoom);
  app.get('/api/rooms/:roomId', roomActionRateLimiter, controller.getRoomStatus);

  // Never leak stack traces on CORS/JSON errors
  app.use((err, _req, res, _next) => {
    if (err?.message === 'Not allowed by CORS') {
      return res.status(403).json({ error: 'Origin not allowed' });
    }
    return res.status(400).json({ error: 'Invalid request' });
  });

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: corsOriginValidator,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  registerSocketHandlers(io, roomManager);

  return { app, server, io, roomManager };
}

// Start server only when executed directly
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  const { server } = createAppServer();
  server.listen(config.port, '0.0.0.0', () => {
    console.log(`Cricket Card Battle server listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  });
}
