import { MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { initChatSession, resetChatSession, sendChatMessage } from '../api/client.js';

const STORAGE_KEY = 'ok_chat_session_id';
const INITIAL_SUGGESTIONS = [
  'Xizmatlar haqida',
  'Narxlar qancha?',
  'Texnologiyalar qanday?',
  'Bog‘lanish',
];

function formatTime(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleTimeString('uz-UZ', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function ChatWidget({ isOpen, onToggle, queuedPrompt, onPromptConsumed, dbConnected }) {
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [messages, setMessages] = useState([]);
  const [suggestions, setSuggestions] = useState(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState('');
  const [loadingSession, setLoadingSession] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorText, setErrorText] = useState('');

  const messagesEndRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!isOpen || initializedRef.current) return;

    let cancelled = false;
    setLoadingSession(true);
    setErrorText('');

    initChatSession(sessionId || undefined)
      .then((data) => {
        if (cancelled) return;
        initializedRef.current = true;
        setSessionId(data.sessionId);
        localStorage.setItem(STORAGE_KEY, data.sessionId);
        setMessages(data.messages || []);
        if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorText(err.message || 'Server yoki PostgreSQL bazasiga ulanib bo‘lmadi.');
        setMessages([
          {
            id: 'local-welcome',
            sender: 'bot',
            agent_name: 'OK',
            message:
              'Salom! Men OK agentiman. Suhbatlarni saqlash uchun backend va PostgreSQL bazasi ishga tushirilgan bo‘lishi kerak.',
            created_at: new Date().toISOString(),
          },
        ]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSession(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, isOpen]);

  async function handleSend(textToSend) {
    const cleanText = String(textToSend ?? input).trim();
    if (!cleanText || sending) return;

    setInput('');
    setErrorText('');

    const optimisticUserMsg = {
      id: `temp-${Date.now()}`,
      sender: 'user',
      agent_name: 'OK',
      message: cleanText,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUserMsg]);
    setSending(true);

    try {
      const data = await sendChatMessage(sessionId || undefined, cleanText);
      initializedRef.current = true;
      setSessionId(data.sessionId);
      localStorage.setItem(STORAGE_KEY, data.sessionId);

      setMessages((prev) => [
        ...prev.filter((item) => item.id !== optimisticUserMsg.id),
        data.userMessage,
        data.botMessage,
      ]);

      if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      }
    } catch (err) {
      setErrorText(err.message || 'Xabarni yuborishda xatolik yuz berdi.');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          agent_name: 'OK',
          message:
            'Hozir server yoki PostgreSQL bazasi bilan aloqa yo‘q. Backend (5000-port) va PostgreSQL ishlayotganini tekshiring.',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (!isOpen || !queuedPrompt || loadingSession || sending) return;
    const prompt = queuedPrompt;
    onPromptConsumed();
    handleSend(prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, queuedPrompt, loadingSession]);

  async function handleReset() {
    if (!sessionId || sending) return;
    setErrorText('');
    setSending(true);
    try {
      const data = await resetChatSession(sessionId);
      setSessionId(data.sessionId);
      localStorage.setItem(STORAGE_KEY, data.sessionId);
      setMessages(data.messages || []);
      setSuggestions(data.suggestions || INITIAL_SUGGESTIONS);
    } catch (err) {
      setErrorText(err.message || 'Yangi suhbat ochishda xatolik.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {isOpen && (
        <aside className="chat-window" aria-label="OK Chatbot oynasi">
          <div className="chat-header">
            <div className="agent-identity">
              <div className="agent-avatar">OK</div>
              <div>
                <div className="agent-name">OK</div>
                <div className="agent-role">
                  <span className={`status-dot ${dbConnected ? 'online' : 'offline'}`} />
                  <span>{dbConnected ? 'Online • PostgreSQL' : 'Agent OK'}</span>
                </div>
              </div>
            </div>

            <div className="chat-header-actions">
              <button
                type="button"
                className="icon-btn"
                title="Yangi suhbat boshlash"
                onClick={handleReset}
                disabled={sending || !sessionId}
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Yopish"
                onClick={() => onToggle(false)}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {errorText && <div className="chat-db-banner">{errorText}</div>}

          <div className="chat-messages">
            {loadingSession && messages.length === 0 ? (
              <div className="chat-row bot">
                <span className="chat-sender-tag">OK</span>
                <div className="chat-bubble">Suhbat yuklanmoqda...</div>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={`chat-row ${msg.sender}`}>
                  {msg.sender === 'bot' && (
                    <span className="chat-sender-tag">{msg.agent_name || 'OK'}</span>
                  )}
                  <div className="chat-bubble">{msg.message}</div>
                  {msg.created_at && (
                    <span className="chat-time">{formatTime(msg.created_at)}</span>
                  )}
                </div>
              ))
            )}

            {sending && (
              <div className="chat-row bot">
                <span className="chat-sender-tag">OK</span>
                <div className="chat-bubble">
                  <div className="typing-dots" aria-label="OK yozmoqda">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-suggestions">
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="suggestion-chip"
                onClick={() => handleSend(item)}
                disabled={sending}
              >
                {item}
              </button>
            ))}
          </div>

          <form
            className="chat-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              placeholder="OK agentga savol yozing..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              className="send-btn"
              aria-label="Yuborish"
              disabled={!input.trim() || sending}
            >
              <Send size={17} />
            </button>
          </form>
        </aside>
      )}

      <button
        type="button"
        className="chat-launcher"
        onClick={() => onToggle(!isOpen)}
        aria-label="OK chatbotni ochish"
      >
        {isOpen ? <X size={19} /> : <MessageSquare size={19} />}
        <span>{isOpen ? 'Chatni yopish' : 'OK • Chatbot'}</span>
      </button>
    </>
  );
}
