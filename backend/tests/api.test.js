import assert from 'node:assert/strict';
import test, { after, before, mock } from 'node:test';
import { createApp } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { AGENT_NAME, buildGreeting, generateOkReply } from '../src/services/okAgent.js';

let server;
let baseUrl;

const SAMPLE_KB = [
  {
    id: 1,
    slug: 'pricing',
    topic: 'Narxlar va tariflar',
    keywords: ['narx', 'qancha', 'tarif', 'pro'],
    answer: 'Start $190, Pro $420, Enterprise $890+.',
    suggestions: ['Muddati qancha?'],
  },
  {
    id: 2,
    slug: 'about-ok',
    topic: 'OK Agent haqida',
    keywords: ['ok', 'agent', 'ism', 'noming'],
    answer: 'Mening ismim OK! Men sizning yordamchi agentingizman.',
    suggestions: ['Xizmatlar haqida'],
  },
];

before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test('buildGreeting introduces agent OK', () => {
  const text = buildGreeting('Ali');
  assert.match(text, /OK/);
  assert.match(text, /Ali/);
  assert.equal(AGENT_NAME, 'OK');
});

test('generateOkReply matches PostgreSQL knowledge_base keywords without false positives', async (t) => {
  const queryMock = t.mock.method(pool, 'query', async (sql) => {
    if (sql.includes('FROM knowledge_base')) {
      return { rows: SAMPLE_KB, rowCount: SAMPLE_KB.length };
    }
    return { rows: [], rowCount: 0 };
  });

  const pricingReply = await generateOkReply('Narxlar qancha?');
  assert.equal(pricingReply.reply, 'Start $190, Pro $420, Enterprise $890+.');

  const identityReply = await generateOkReply('Agent nomi OK mi?');
  assert.match(identityReply.reply, /Mening ismim OK/);

  const unknownReply = await generateOkReply('yoki boshqa savol bor edi');
  assert.match(unknownReply.reply, /Men OK — savolingizni qabul qildim/);
  assert.ok(queryMock.mock.callCount() >= 3);
});

test('GET /api/health returns connected when PostgreSQL responds', async (t) => {
  t.mock.method(pool, 'query', async () => ({
    rows: [{ server_time: '2026-12-09T16:40:00.000Z' }],
    rowCount: 1,
  }));

  const res = await fetch(`${baseUrl}/api/health`);
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.status, 'ok');
  assert.equal(data.agent, 'OK');
  assert.equal(data.database, 'connected');
});

test('POST /api/chat/message validates input and stores user + OK bot message', async (t) => {
  const validSessionId = '11111111-1111-4111-8111-111111111111';

  t.mock.method(pool, 'query', async (sql, params) => {
    if (sql.includes('SELECT id, visitor_name')) {
      return { rows: [{ id: validSessionId, visitor_name: 'Mehmon' }], rowCount: 1 };
    }
    if (sql.includes('INSERT INTO chat_messages') && sql.includes("'user'")) {
      return {
        rows: [
          {
            id: 10,
            session_id: params[0],
            sender: 'user',
            agent_name: params[1],
            message: params[2],
            created_at: '2026-12-09T16:40:00.000Z',
          },
        ],
        rowCount: 1,
      };
    }
    if (sql.includes('SELECT sender, message')) {
      return { rows: [{ sender: 'user', message: 'Salom' }], rowCount: 1 };
    }
    if (sql.includes('INSERT INTO chat_messages') && sql.includes("'bot'")) {
      return {
        rows: [
          {
            id: 11,
            session_id: params[0],
            sender: 'bot',
            agent_name: params[1],
            message: params[2],
            created_at: '2026-12-09T16:40:01.000Z',
          },
        ],
        rowCount: 1,
      };
    }
    return { rows: [], rowCount: 0 };
  });

  const emptyRes = await fetch(`${baseUrl}/api/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId: validSessionId, message: '   ' }),
  });
  assert.equal(emptyRes.status, 400);

  const okRes = await fetch(`${baseUrl}/api/chat/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId: validSessionId, message: 'Salom' }),
  });
  const okData = await okRes.json();
  assert.equal(okRes.status, 201);
  assert.equal(okData.agentName, 'OK');
  assert.equal(okData.userMessage.sender, 'user');
  assert.equal(okData.botMessage.sender, 'bot');
  assert.match(okData.botMessage.message, /OK/);
});

test('POST /api/leads validates email and persists lead', async (t) => {
  t.mock.method(pool, 'query', async (_sql, params) => ({
    rows: [
      {
        id: 1,
        name: params[0],
        email: params[1],
        plan: params[2],
        message: params[3],
        source: params[4],
        created_at: '2026-12-09T16:40:00.000Z',
      },
    ],
    rowCount: 1,
  }));

  const badRes = await fetch(`${baseUrl}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Ali', email: 'not-an-email', message: 'Salom loyiha' }),
  });
  assert.equal(badRes.status, 400);

  const goodRes = await fetch(`${baseUrl}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Ali',
      email: 'ali@example.com',
      plan: 'Pro',
      message: 'Landing page va OK chatbot kerak',
    }),
  });
  const goodData = await goodRes.json();
  assert.equal(goodRes.status, 201);
  assert.equal(goodData.lead.plan, 'Pro');
});
