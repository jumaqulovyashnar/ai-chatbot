import pg from 'pg';
import { config } from '../config/env.js';

const { Pool } = pg;

export const pool = new Pool({
  ...config.db,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool xatosi:', err.message);
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function checkDbConnection() {
  const result = await pool.query('SELECT NOW() AS server_time');
  return result.rows[0];
}
