import { initDatabase } from './initDb.js';
import { pool } from './pool.js';

async function main() {
  try {
    await initDatabase();
    console.log('PostgreSQL jadvallari va boshlang‘ich ma’lumotlar muvaffaqiyatli yaratildi.');
  } catch (error) {
    console.error('Bazani yaratishda xatolik:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
