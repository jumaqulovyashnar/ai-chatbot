import { ChevronDown, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getKnowledgeTopics } from '../api/client.js';

const FALLBACK_FAQ = [
  {
    id: 1,
    topic: 'OK agent nima qila oladi?',
    answer:
      'OK — sahifadagi aqlli yordamchi agent. U xizmatlar, tariflar, muddatlar va texnologiyalar bo‘yicha savollarga javob beradi hamda suhbatni PostgreSQL bazasida saqlaydi.',
  },
  {
    id: 2,
    topic: 'Qanday texnologiyalar ishlatilgan?',
    answer:
      'Frontend qismi React (Vite), Backend qismi Node.js + Express, Ma’lumotlar bazasi esa PostgreSQL asosida qurilgan.',
  },
  {
    id: 3,
    topic: 'Loyiha necha kunda tayyor bo‘ladi?',
    answer:
      'Oddiy landing sahifa 3–5 kunda, OK chatbot va PostgreSQL bazali to‘liq loyiha esa 7–12 ish kunida topshiriladi.',
  },
];

export default function FaqSection({ onAskOk }) {
  const [items, setItems] = useState(FALLBACK_FAQ);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    let active = true;
    getKnowledgeTopics()
      .then((data) => {
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
        }
      })
      .catch(() => {
        // Baza ulanmagan holatda fallback FAQ ishlaydi
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="faq" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">FAQ</span>
          <h2 className="section-title">Ko‘p so‘raladigan savollar</h2>
          <p className="section-subtitle">
            Savollar ro‘yxati PostgreSQL bilimlar bazasidan olinadi va OK agent ham shu ma’lumotlarga
            tayanadi.
          </p>
        </div>

        <div className="faq-list">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.id || item.topic} className="faq-item">
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                >
                  <span>{item.topic}</span>
                  <ChevronDown
                    size={18}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
                {isOpen && (
                  <div className="faq-body">
                    <p>{item.answer}</p>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm faq-ask-btn"
                      onClick={() => onAskOk(`${item.topic} haqida qo‘shimcha ma’lumot ber`)}
                    >
                      <MessageCircle size={15} />
                      <span>OK dan so‘rash</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
