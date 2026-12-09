import { ArrowRight, Bot, Database, Sparkles } from 'lucide-react';

export default function Hero({ onOpenChat }) {
  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-eyebrow">
            <Sparkles size={15} />
            <span>React • Node.js • PostgreSQL • OK Agent</span>
          </div>

          <h1 className="hero-title">
            Biznesingiz uchun zamonaviy <span className="gradient-text">Landing Page</span> va
            aqlli <span className="gradient-text">OK Chatbot</span>
          </h1>

          <p className="hero-subtitle">
            Mijozlaringiz bilan 24/7 muloqot qiladigan <strong>OK</strong> yordamchi agenti,
            tezkor React interfeysi va barcha suhbatlar hamda arizalarni xavfsiz saqlovchi
            PostgreSQL ma’lumotlar bazasi bir platformada.
          </p>

          <div className="hero-cta">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenChat('Salom OK, xizmatlar haqida ma’lumot ber')}
            >
              <Bot size={18} />
              <span>OK Agentni sinab ko‘rish</span>
            </button>
            <a href="#aloqa" className="btn btn-secondary">
              <span>Ariza qoldirish</span>
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="hero-metrics">
            <div>
              <div className="metric-value">24/7</div>
              <div className="metric-label">OK agent javob tezligi</div>
            </div>
            <div>
              <div className="metric-value">PostgreSQL</div>
              <div className="metric-label">Suhbat va leadlar bazasi</div>
            </div>
            <div>
              <div className="metric-value">Node + React</div>
              <div className="metric-label">Tezkor zamonaviy stek</div>
            </div>
          </div>
        </div>

        <div className="hero-card" aria-label="OK chatbot ko‘rinishi">
          <div className="hero-card-header">
            <div className="agent-identity">
              <div className="agent-avatar">OK</div>
              <div>
                <div className="agent-name">OK</div>
                <div className="agent-role">
                  <span className="status-dot online" />
                  <span>Aqlli yordamchi agent</span>
                </div>
              </div>
            </div>
            <Database size={18} color="#94a3b8" />
          </div>

          <div className="preview-messages">
            <div className="preview-bubble bot">
              Salom! Men <strong>OK</strong> — sizning yordamchi agentingizman. Xizmatlar yoki
              tariflar bo‘yicha savolingiz bormi?
            </div>
            <div className="preview-bubble user">
              Qaysi texnologiyalarda ishlaysizlar va bazada nima ishlatiladi?
            </div>
            <div className="preview-bubble bot">
              Frontend — React, Backend — Node.js + Express, Ma’lumotlar bazasi esa ishonchli
              PostgreSQL! Barcha suhbatlar bazada saqlanadi.
            </div>
          </div>

          <div className="stack-badges">
            <span className="stack-badge">React 18</span>
            <span className="stack-badge">Node.js API</span>
            <span className="stack-badge">PostgreSQL</span>
            <span className="stack-badge">Agent: OK</span>
          </div>
        </div>
      </div>
    </section>
  );
}
