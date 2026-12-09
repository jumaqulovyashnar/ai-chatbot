import { Clock, Mail, Send, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { submitLead } from '../api/client.js';

export default function ContactForm({ selectedPlan }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    plan: selectedPlan || 'Pro',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (selectedPlan) {
      setForm((prev) => ({ ...prev, plan: selectedPlan }));
    }
  }, [selectedPlan]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const result = await submitLead({ ...form, source: 'landing_form' });
      setFeedback({
        type: 'success',
        text: result.message || 'Arizangiz muvaffaqiyatli yuborildi!',
      });
      setForm((prev) => ({ ...prev, name: '', email: '', message: '' }));
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.message || 'Yuborishda xatolik yuz berdi.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="aloqa" className="section">
      <div className="container">
        <div className="contact-wrapper">
          <div className="contact-info">
            <span className="section-tag">Aloqa</span>
            <h3>Loyihangizni bugun boshlang</h3>
            <p>
              Formani to‘ldiring — so‘rovingiz to‘g‘ridan-to‘g‘ri Node.js backend orqali PostgreSQL
              ma’lumotlar bazasiga saqlanadi.
            </p>

            <div className="contact-highlights">
              <div className="contact-highlight-item">
                <Clock size={18} color="#34d399" />
                <span>30 daqiqa ichida mutaxassis javobi</span>
              </div>
              <div className="contact-highlight-item">
                <Shield size={18} color="#818cf8" />
                <span>Ma’lumotlar PostgreSQL bazasida xavfsiz saqlanadi</span>
              </div>
              <div className="contact-highlight-item">
                <Mail size={18} color="#34d399" />
                <span>hello@okstudio.uz • +998 90 123 45 67</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {feedback && (
              <div
                className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}
              >
                {feedback.text}
              </div>
            )}

            <div className="form-grid">
              <div className="field">
                <label htmlFor="lead-name">Ismingiz</label>
                <input
                  id="lead-name"
                  type="text"
                  required
                  placeholder="Masalan: Sardor"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="field">
                <label htmlFor="lead-email">Email manzilingiz</label>
                <input
                  id="lead-email"
                  type="email"
                  required
                  placeholder="sardor@example.com"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="lead-plan">Qiziqayotgan tarif</label>
              <select
                id="lead-plan"
                value={form.plan}
                onChange={(e) => setForm((prev) => ({ ...prev, plan: e.target.value }))}
              >
                <option value="Start">Start ($190)</option>
                <option value="Pro">Pro ($420)</option>
                <option value="Enterprise">Enterprise ($890+)</option>
                <option value="Umumiy">Umumiy konsultatsiya</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="lead-message">Loyiha haqida qisqacha</label>
              <textarea
                id="lead-message"
                rows="4"
                required
                placeholder="Qanday landing page yoki chatbot kerakligini yozing..."
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={16} />
              <span>{submitting ? 'Yuborilmoqda...' : 'Ariza yuborish'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
