-- OK Landing Page & Chatbot PostgreSQL Schema

CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY,
  visitor_name VARCHAR(100) NOT NULL DEFAULT 'Mehmon',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  sender VARCHAR(20) NOT NULL CHECK (sender IN ('user', 'bot')),
  agent_name VARCHAR(50) NOT NULL DEFAULT 'OK',
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session_created
  ON chat_messages (session_id, created_at ASC, id ASC);

CREATE TABLE IF NOT EXISTS knowledge_base (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(80) UNIQUE NOT NULL,
  topic VARCHAR(120) NOT NULL,
  keywords TEXT[] NOT NULL,
  answer TEXT NOT NULL,
  suggestions TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_leads (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  plan VARCHAR(60) NOT NULL DEFAULT 'Umumiy',
  message TEXT NOT NULL,
  source VARCHAR(40) NOT NULL DEFAULT 'landing_form',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_leads_created
  ON contact_leads (created_at DESC);

INSERT INTO knowledge_base (slug, topic, keywords, answer, suggestions)
VALUES
  (
    'services',
    'Xizmatlar',
    ARRAY['xizmat', 'nima qilasiz', 'loyiha', 'sayt', 'landing', 'chatbot', 'bot', 'service', 'services', 'yordam'],
    'Biz zamonaviy React landing sahifalar, Node.js backend API tizimlari, PostgreSQL ma''lumotlar bazasi integratsiyasi va aqlli veb-chatbotlar yaratamiz. Loyiha tezkor, moslashuvchan va biznesingizga mos dizaynda topshiriladi.',
    ARRAY['Narxlar qancha?', 'Muddati qancha?', 'Texnologiyalar qanday?']
  ),
  (
    'pricing',
    'Narxlar va tariflar',
    ARRAY['narx', 'qancha', 'tarif', 'tolov', 'pul', 'baho', 'price', 'pricing', 'cost', 'start', 'pro', 'enterprise'],
    'Bizda 3 ta qulay tarif mavjud:\n• Start ($190) — Tezkor landing page va aloqa formasi.\n• Pro ($420) — Landing page + OK chatbot + Node.js & PostgreSQL baza.\n• Enterprise ($890+) — To''liq CRM, analitika va individual integratsiyalar.',
    ARRAY['Pro tarifi haqida', 'Qanday bog''lansam bo''ladi?', 'Muddati qancha?']
  ),
  (
    'tech-stack',
    'Texnologiyalar',
    ARRAY['texnologiya', 'stack', 'react', 'node', 'nodejs', 'postgres', 'postgresql', 'baza', 'database', 'backend', 'frontend'],
    'Loyihamiz eng ishonchli zamonaviy texnologiyalar ustida qurilgan: Frontend — React + Vite, Backend — Node.js + Express, Ma''lumotlar bazasi — PostgreSQL. Barcha suhbatlar va arizalar xavfsiz tarzda PostgreSQL bazasida saqlanadi.',
    ARRAY['Narxlar qancha?', 'OK agent nima qila oladi?', 'Ariza qoldirish']
  ),
  (
    'timeline',
    'Topshirish muddati',
    ARRAY['muddat', 'qachon', 'tez', 'kun', 'vaqt', 'deadline', 'time', 'how long'],
    'Oddiy landing sahifa 3–5 ish kunida, OK chatbot va PostgreSQL bazali to''liq tizim esa 7–12 ish kunida tayyor bo''ladi. Har bir bosqichda jonli demo taqdim etamiz.',
    ARRAY['Narxlar qancha?', 'Xizmatlar haqida', 'Aloqa ma''lumotlari']
  ),
  (
    'contact',
    'Bog''lanish',
    ARRAY['aloqa', 'boglanish', 'telefon', 'email', 'telegram', 'manzil', 'konsultatsiya', 'contact', 'support', 'ariza'],
    'Biz bilan sahifadagi "Ariza qoldirish" formasi orqali bog''lanishingiz mumkin — ma''lumotingiz darhol PostgreSQL bazasiga saqlanadi va mutaxassisimiz 30 daqiqa ichida javob beradi. Shuningdek: hello@okstudio.uz | +998 90 123 45 67.',
    ARRAY['Xizmatlar haqida', 'Narxlar qancha?', 'Muddati qancha?']
  ),
  (
    'about-ok',
    'OK Agent haqida',
    ARRAY['ok', 'okmi', 'ok agent', 'sen kimsan', 'agent nomi', 'ism', 'noming', 'kimsan', 'kim', 'o''zing', 'ozing', 'yordamchi', 'who', 'bot haqida'],
    'Mening ismim OK! Men ushbu landing sahifaning aqlli yordamchi agentiman. Sizning savollaringizga javob beraman, xizmatlar va tariflar bo''yicha yo''naltiraman hamda barcha yozishmalarimizni PostgreSQL bazasida saqlab boraman.',
    ARRAY['Xizmatlar haqida', 'Texnologiyalar qanday?', 'Narxlar qancha?']
  )
ON CONFLICT (slug) DO UPDATE SET
  topic = EXCLUDED.topic,
  keywords = EXCLUDED.keywords,
  answer = EXCLUDED.answer,
  suggestions = EXCLUDED.suggestions;
