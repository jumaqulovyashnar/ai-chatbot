import { createApp } from './app.js';
import { config } from './config/env.js';
import { initDatabase } from './db/initDb.js';

const app = createApp();

async function startServer() {
  try {
    await initDatabase();
    console.log('PostgreSQL bazasi tayyor (jadvallar tekshirildi).');
  } catch (error) {
    console.warn(
      'Ogohlantirish: PostgreSQL bazasiga hozircha ulanib bo‘lmadi:',
      error.message
    );
    console.warn(
      'PostgreSQL ni ishga tushiring (masalan: docker compose up -d), so‘ng API avtomatik ishlaydi.'
    );
  }

  app.listen(config.port, () => {
    console.log(`Backend server http://localhost:${config.port} manzilida ishlamoqda`);
  });
}

startServer();
