import { query } from '../db/pool.js';

export const AGENT_NAME = 'OK';

export const DEFAULT_SUGGESTIONS = [
  'Xizmatlar haqida',
  'Narxlar qancha?',
  'Texnologiyalar qanday?',
  'Bog‘lanish',
];

function normalizeText(input) {
  return String(input || '')
    .toLowerCase()
    .replace(/[‘’`´']/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildGreeting(visitorName = 'Mehmon') {
  const cleanName = visitorName && visitorName !== 'Mehmon' ? `, ${visitorName}` : '';
  return `Salom${cleanName}! Men ${AGENT_NAME} — sizning aqlli yordamchi agentingizman. Landing sahifamiz, xizmatlar, narxlar yoki texnologiyalar bo‘yicha istalgan savolingizni bering!`;
}

function detectStaticIntent(normalized) {
  if (!normalized) {
    return null;
  }

  const words = normalized.split(' ');
  const greetingWords = ['salom', 'assalom', 'assalomu', 'alaykum', 'hello', 'hi', 'hey', 'privet', 'qalesan', 'yaxshimisiz'];
  const thanksWords = ['rahmat', 'raxmat', 'tashakkur', 'thanks', 'thank', 'spasibo'];
  const byeWords = ['xayr', 'korishguncha', 'bye', 'goodbye', 'poka'];

  const isShortGreeting =
    words.length <= 4 && words.some((w) => greetingWords.some((g) => w.startsWith(g)));

  if (isShortGreeting) {
    return {
      reply: `Salom! Men ${AGENT_NAME} agentiman. Sizga qanday yordam bera olaman? Xizmatlar, tariflar yoki loyiha muddati haqida so‘rashingiz mumkin.`,
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  if (words.some((w) => thanksWords.some((t) => w.startsWith(t)))) {
    return {
      reply: `Arzimaydi! Yana savollaringiz bo‘lsa, men — ${AGENT_NAME} doim shu yerdaman. Agar loyiha boshlashga tayyor bo‘lsangiz, sahifadagi ariza formasini to‘ldirishingiz mumkin.`,
      suggestions: ['Bog‘lanish', 'Narxlar qancha?'],
    };
  }

  if (words.some((w) => byeWords.some((b) => w.startsWith(b)))) {
    return {
      reply: `Xayr! Yana murojaat qilganingizda ${AGENT_NAME} agentingiz barcha suhbat tarixini eslab qoladi. Omad!`,
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  return null;
}

export async function generateOkReply(userMessage, recentHistory = []) {
  const normalized = normalizeText(userMessage);

  // 1. Simple conversational intents
  const staticMatch = detectStaticIntent(normalized);
  if (staticMatch) {
    return staticMatch;
  }

  // 2. Match against PostgreSQL knowledge_base table
  const kbResult = await query(
    'SELECT slug, topic, keywords, answer, suggestions FROM knowledge_base ORDER BY id ASC'
  );

  let bestMatch = null;
  let bestScore = 0;

  const normalizedWords = normalized.split(' ');

  for (const row of kbResult.rows) {
    let score = 0;
    for (const kw of row.keywords || []) {
      const cleanKw = normalizeText(kw);
      if (!cleanKw) continue;

      if (normalized === cleanKw) {
        score += 5;
      } else if (cleanKw.length <= 3) {
        if (normalizedWords.includes(cleanKw)) {
          score += 3;
        }
      } else if (normalized.includes(cleanKw)) {
        score += 3;
      } else {
        const kwParts = cleanKw.split(' ');
        if (kwParts.length > 1 && kwParts.every((part) => normalized.includes(part))) {
          score += 2;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = row;
    }
  }

  if (bestMatch && bestScore > 0) {
    return {
      reply: bestMatch.answer,
      suggestions:
        bestMatch.suggestions && bestMatch.suggestions.length > 0
          ? bestMatch.suggestions
          : DEFAULT_SUGGESTIONS,
    };
  }

  // 3. Plan-specific follow-up hint if user asks short follow-up
  if (normalized.includes('demo') || normalized.includes('sinab') || normalized.includes('buyurtma')) {
    return {
      reply: `Ajoyib tanlov! Demo yoki buyurtma uchun sahifaning pastki qismidagi "Ariza qoldirish" formasiga ismingiz va emailingizni kiriting — ma'lumotingiz to‘g‘ridan-to‘g‘ri PostgreSQL bazasiga tushadi.`,
      suggestions: ['Narxlar qancha?', 'Muddati qancha?'],
    };
  }

  // 4. Contextual fallback mentioning agent OK & PostgreSQL persistence
  const userTurns = recentHistory.filter((item) => item.sender === 'user').length;
  const extraHint =
    userTurns >= 2
      ? ' Agar aniqroq texnik savolingiz bo‘lsa, sahifadagi aloqa formasi orqali jamoamizga yuborishingiz ham mumkin.'
      : '';

  return {
    reply: `Men ${AGENT_NAME} — savolingizni qabul qildim ("${userMessage.trim()}"). Hozircha bu mavzu bo‘yicha aniq ma'lumot topilmadi, lekin xizmatlar, tariflar, texnologiyalar (React + Node.js + PostgreSQL) yoki bog‘lanish bo‘yicha yordam bera olaman.${extraHint}`,
    suggestions: DEFAULT_SUGGESTIONS,
  };
}
