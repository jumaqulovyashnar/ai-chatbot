import cors from 'cors';
import express from 'express';
import { config } from './config/env.js';
import { checkDbConnection } from './db/pool.js';
import chatRoutes from './routes/chatRoutes.js';
import leadRoutes from './routes/leadRoutes.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: config.frontendUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      const dbStatus = await checkDbConnection();
      res.json({
        status: 'ok',
        agent: 'OK',
        database: 'connected',
        serverTime: dbStatus.server_time,
      });
    } catch (error) {
      res.status(503).json({
        status: 'degraded',
        agent: 'OK',
        database: 'disconnected',
        error: error.message,
      });
    }
  });

  app.use('/api/chat', chatRoutes);
  app.use('/api/leads', leadRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'So‘ralgan API manzili topilmadi.' });
  });

  app.use((err, _req, res, _next) => {
    console.error('Server xatosi:', err);
    const isDbError =
      err?.code === 'ECONNREFUSED' ||
      err?.code === '28P01' ||
      err?.code === '3D000' ||
      err?.message?.includes('connect');

    res.status(isDbError ? 503 : 500).json({
      error: isDbError
        ? 'PostgreSQL bazasiga ulanib bo‘lmadi. Baza ishga tushganini tekshiring.'
        : 'Serverda ichki xatolik yuz berdi.',
    });
  });

  return app;
}
