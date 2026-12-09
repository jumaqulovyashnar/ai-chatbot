import { Bot, Database, Layers, ShieldCheck } from 'lucide-react';

const FEATURES = [
  {
    icon: Bot,
    title: 'OK Chatbot Agent',
    description:
      'Mijozlar savollariga bir zumda javob beradigan, PostgreSQL bilimlar bazasidan foydalanuvchi OK agenti.',
  },
  {
    icon: Database,
    title: 'PostgreSQL Baza',
    description:
      'Har bir suhbat sessiyasi, xabarlar tarixi, FAQ va mijoz arizalari PostgreSQL jadvallarida saqlanadi.',
  },
  {
    icon: Layers,
    title: 'Node.js Backend API',
    description:
      'Express asosidagi tezkor REST API sessiyalar, chat xabarlari va arizalarni ishonchli boshqaradi.',
  },
  {
    icon: ShieldCheck,
    title: 'Moslashuvchan React UI',
    description:
      'Desktop va mobil qurilmalarda birdek chiroyli va tezkor ishlaydigan zamonaviy landing sahifa.',
  },
];

export default function Features() {
  return (
    <section id="xizmatlar" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Imkoniyatlar</span>
          <h2 className="section-title">Nima uchun aynan OK platformasi?</h2>
          <p className="section-subtitle">
            Oddiy landing sahifadan ko‘proq: tashrif buyuruvchilarni mijozga aylantiruvchi jonli
            suhbat va ma’lumotlar tizimi.
          </p>
        </div>

        <div className="features-grid">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="feature-card">
                <div className="feature-icon">
                  <Icon size={22} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            );
          })}
        </div>

        <div className="arch-strip">
          <div className="arch-step">
            <div className="arch-num">1</div>
            <div>
              <h4>React Landing & Chat UI</h4>
              <p>Foydalanuvchi sahifani ko‘radi va pastki o‘ng burchakdagi OK chatbotga yozadi.</p>
            </div>
          </div>
          <div className="arch-step">
            <div className="arch-num">2</div>
            <div>
              <h4>Node.js + Express API</h4>
              <p>So‘rovni qabul qiladi, OK agent mantiqi orqali mos javobni shakllantiradi.</p>
            </div>
          </div>
          <div className="arch-step">
            <div className="arch-num">3</div>
            <div>
              <h4>PostgreSQL Saqlash</h4>
              <p>Suhbatlar, sessiyalar va ariza ma’lumotlari doimiy xotirada saqlanadi.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
