const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Server bilan aloqada xatolik yuz berdi.');
    error.status = response.status;
    error.payload = data;
    throw error;
  }

  return data;
}

export async function getHealth() {
  try {
    return await request('/api/health');
  } catch (error) {
    return {
      status: 'offline',
      database: 'disconnected',
      error: error.message,
    };
  }
}

export function initChatSession(sessionId, visitorName = 'Mehmon') {
  return request('/api/chat/session', {
    method: 'POST',
    body: JSON.stringify({ sessionId, visitorName }),
  });
}

export function sendChatMessage(sessionId, message, visitorName = 'Mehmon') {
  return request('/api/chat/message', {
    method: 'POST',
    body: JSON.stringify({ sessionId, message, visitorName }),
  });
}

export function resetChatSession(sessionId) {
  return request(`/api/chat/history/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
}

export function getKnowledgeTopics() {
  return request('/api/chat/knowledge');
}

export function submitLead(payload) {
  return request('/api/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
