import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const plan = String(req.body?.plan || 'Umumiy').trim() || 'Umumiy';
    const message = String(req.body?.message || '').trim();
    const source = String(req.body?.source || 'landing_form').trim() || 'landing_form';

    if (name.length < 2) {
      return res.status(400).json({ error: 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak.' });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'To‘g‘ri email manzilini kiriting.' });
    }

    if (message.length < 5) {
      return res.status(400).json({ error: 'Xabar kamida 5 ta belgidan iborat bo‘lishi kerak.' });
    }

    const result = await query(
      `INSERT INTO contact_leads (name, email, plan, message, source)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, plan, message, source, created_at`,
      [name.slice(0, 120), email.slice(0, 160), plan.slice(0, 60), message.slice(0, 2000), source.slice(0, 40)]
    );

    res.status(201).json({
      message: 'Arizangiz PostgreSQL bazasiga muvaffaqiyatli saqlandi!',
      lead: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const result = await query(
      `SELECT id, name, plan, source, created_at
       FROM contact_leads
       ORDER BY created_at DESC
       LIMIT 20`
    );
    res.json({ count: result.rowCount, leads: result.rows });
  } catch (error) {
    next(error);
  }
});

export default router;
