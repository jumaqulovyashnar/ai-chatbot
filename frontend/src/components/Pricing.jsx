import { Check } from 'lucide-react';

const PLANS = [
  {
    name: 'Start',
    price: '$190',
    description: 'Kichik biznes va tez start uchun ixcham landing sahifa.',
    features: [
      'Zamonaviy React landing sahifa',
      'Mobilga to‘liq mos dizayn',
      'Aloqa va ariza formasi',
      '3–5 ish kunida tayyor',
    ],
    featured: false,
  },
  {
    name: 'Pro',
    price: '$420',
    description: 'Landing sahifa + OK chatbot + PostgreSQL baza to‘liq to‘plami.',
    features: [
      'Landing sahifa + OK Chatbot',
      'Node.js + PostgreSQL integratsiyasi',
      'Suhbat tarixi va leadlar bazasi',
      '7–10 ish kunida tayyor',
    ],
    featured: true,
  },
  {
    name: 'Enterprise',
    price: '$890+',
    description: 'Katta loyihalar, CRM integratsiya va maxsus funksiyalar uchun.',
    features: [
      'Individual UI/UX dizayn',
      'Kengaytirilgan OK agent ssenariylari',
      'CRM / Telegram bot ulanishi',
      'Doimiy texnik qo‘llab-quvvatlash',
    ],
    featured: false,
  },
];

export default function Pricing({ onSelectPlan, onAskOk }) {
  return (
    <section id="tariflar" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Tariflar</span>
          <h2 className="section-title">Shaffof va qulay narxlar</h2>
          <p className="section-subtitle">
            O‘zingizga mos tarifni tanlang yoki OK agentdan batafsil ma’lumot so‘rang.
          </p>
        </div>

        <div className="pricing-grid">
          {PLANS.map((plan) => (
            <div key={plan.name} className={`pricing-card ${plan.featured ? 'featured' : ''}`}>
              {plan.featured && <span className="popular-badge">Eng ommabop</span>}
              <h3 className="plan-name">{plan.name}</h3>
              <div className="plan-price">{plan.price}</div>
              <p className="plan-desc">{plan.description}</p>

              <ul className="plan-list">
                {plan.features.map((feat) => (
                  <li key={feat}>
                    <Check size={16} color="#34d399" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="plan-actions">
                <button
                  type="button"
                  className={`btn ${plan.featured ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => onSelectPlan(plan.name)}
                >
                  Tarifni tanlash
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onAskOk(`${plan.name} tarifi haqida batafsil aytib ber`)}
                >
                  OK agentdan so‘rash
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
