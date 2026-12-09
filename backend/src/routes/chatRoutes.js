import crypto from 'node:crypto';
import { Router } from 'express';
import { query } from '../db/pool.js';
import {
  AGENT_NAME,
  DEFAULT_SUGGESTIONS,
  buildGreeting,
  generateOkReply,
} from '../services/okAgent.js';

const router = Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

async function ensureSession(sessionId, visitorName = 'Mehmon') {
  const existing = await query(
    'SELECT id, visitor_name, created_at FROM chat_sessions WHERE id = $1',
    [sessionId]
  );

  if (existing.rowCount > 0) {
    return { session: existing.rows[0], created: false };
  }

  const inserted = await query(
    `INSERT INTO chat_sessions (id, visitor_name)
     VALUES ($1, $2)
     RETURNING id, visitor_name, created_at`,
    [sessionId, visitorName.slice(0, 100)]
  );

  const greetingText = buildGreeting(visitorName);
  await query(
    `INSERT INTO chat_messages (session_id, sender, agent_name, message)
     VALUES ($1, 'bot', $2, $3)`,
    [sessionId, AGENT_NAME, greetingText]
  );

  return { session: inserted.rows[0], created: true };
}

router.post('/session', async (req, res, next) => {
  try {
    const incomingId = req.body?.sessionId;
    const visitorName = String(req.body?.visitorName || 'Mehmon').trim() || 'Mehmon';
    const sessionId = isValidUuid(incomingId) ? incomingId : crypto.randomUUID();

    await ensureSession(sessionId, visitorName);

    const messagesResult = await query(
      `SELECT id, session_id, sender, agent_name, message, created_at
       FROM chat_messages
       WHERE session_id = $1
       ORDER BY created_at ASC, id ASC`,
      [sessionId]
    );

    res.json({
      sessionId,
      agentName: AGENT_NAME,
      messages: messagesResult.rows,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history/:sessionId', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    if (!isValidUuid(sessionId)) {
      return res.status(400).json({ error: 'Noto‘g‘ri sessionId formati.' });
    }

    const sessionResult = await query(
      'SELECT id, visitor_name, created_at FROM chat_sessions WHERE id = $1',
      [sessionId]
    );

    if (sessionResult.rowCount === 0) {
      return res.status(404).json({ error: 'Suhbat sessiyasi topilmadi.' });
    }

    const messagesResult = await query(
      `SELECT id, session_id, sender, agent_name, message, created_at
       FROM chat_messages
       WHERE session_id = $1
       ORDER BY created_at ASC, id ASC`,
      [sessionId]
    );

    res.json({
      sessionId,
      agentName: AGENT_NAME,
      messages: messagesResult.rows,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  } catch (error) {
    next(error);
  }
});

router.post('/message', async (req, res, next) => {
  try {
    const rawMessage = req.body?.message;
    const visitorName = String(req.body?.visitorName || 'Mehmon').trim() || 'Mehmon';
    const incomingSessionId = req.body?.sessionId;

    if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
      return res.status(400).json({ error: 'Xabar matni bo‘sh bo‘lmasligi kerak.' });
    }

    const messageText = rawMessage.trim();
    if (messageText.length > 1500) {
      return res.status(400).json({ error: 'Xabar 1500 belgidan oshmasligi kerak.' });
    }

    const sessionId = isValidUuid(incomingSessionId)
      ? incomingSessionId
      : crypto.randomUUID();

    await ensureSession(sessionId, visitorName);

    const userInsert = await query(
      `INSERT INTO chat_messages (session_id, sender, agent_name, message)
       VALUES ($1, 'user', $2, $3)
       RETURNING id, session_id, sender, agent_name, message, created_at`,
      [sessionId, AGENT_NAME, messageText]
    );

    const historyResult = await query(
      `SELECT sender, message
       FROM chat_messages
       WHERE session_id = $1
       ORDER BY created_at DESC, id DESC
       LIMIT 10`,
      [sessionId]
    );

    const { reply, suggestions } = await generateOkReply(
      messageText,
      historyResult.rows.reverse()
    );

    const botInsert = await query(
      `INSERT INTO chat_messages (session_id, sender, agent_name, message)
       VALUES ($1, 'bot', $2, $3)
       RETURNING id, session_id, sender, agent_name, message, created_at`,
      [sessionId, AGENT_NAME, reply]
    );

    await query('UPDATE chat_sessions SET updated_at = NOW() WHERE id = $1', [sessionId]);

    res.status(201).json({
      sessionId,
      agentName: AGENT_NAME,
      userMessage: userInsert.rows[0],
      botMessage: botInsert.rows[0],
      suggestions,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/history/:sessionId', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    if (!isValidUuid(sessionId)) {
      return res.status(400).json({ error: 'Noto‘g‘ri sessionId formati.' });
    }

    await query('DELETE FROM chat_sessions WHERE id = $1', [sessionId]);
    const newSessionId = crypto.randomUUID();
    await ensureSession(newSessionId);

    const messagesResult = await query(
      `SELECT id, session_id, sender, agent_name, message, created_at
       FROM chat_messages
       WHERE session_id = $1
       ORDER BY created_at ASC, id ASC`,
      [newSessionId]
    );

    res.json({
      sessionId: newSessionId,
      agentName: AGENT_NAME,
      messages: messagesResult.rows,
      suggestions: DEFAULT_SUGGESTIONS,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/knowledge', async (_req, res, next) => {
  try {
    const result = await query(
      'SELECT id, slug, topic, answer, suggestions FROM knowledge_base ORDER BY id ASC'
    );
    res.json({ agentName: AGENT_NAME, items: result.rows });
  } catch (error) {
    next(error);
  }
});

export default router;
