# OK Studio — Landing Page + OK Chatbot (React + Node.js + PostgreSQL)

Zamonaviy **React** landing sahifa, suhbatdosh **OK** chatbot agenti, **Node.js (Express)** backend API va **PostgreSQL** ma'lumotlar bazasidan iborat to'liq kichik full-stack loyiha.

## Texnologiyalar
- **Frontend:** React 18, Vite, Lucide Icons, CSS3
- **Backend:** Node.js, Express, `pg` (PostgreSQL driver)
- **Ma'lumotlar bazasi:** PostgreSQL 16
- **Chatbot agenti:** `OK`

## Loyiha tuzilishi
```text
├── docker-compose.yml          # PostgreSQL konteyner sozlamasi
├── package.json                # Umumiy yordamchi skriptlar
├── backend/
│   ├── .env                    # Backend va PostgreSQL sozlamalari
│   └── src/
│       ├── app.js              # Express ilovasi va API marshrutlari
│       ├── server.js           # Serverni ishga tushirish
│       ├── config/env.js       # Muhit o'zgaruvchilari
│       ├── db/
│       │   ├── pool.js         # PostgreSQL ulanish pooli
│       │   ├── schema.sql      # Jadvallar va boshlang'ich bilimlar bazasi
│       │   ├── initDb.js       # Bazani ishga tushirish funksiyasi
│       │   └── runInit.js      # Qo'lda baza yaratish skripti
│       ├── routes/
│       │   ├── chatRoutes.js   # OK chatbot API endpointlari
│       │   └── leadRoutes.js   # Ariza (contact form) endpointlari
│       └── services/
│           └── okAgent.js      # OK agent javob generatsiya logikasi
└── frontend/
    ├── vite.config.js          # Vite va /api proxy sozlamasi
    └── src/
        ├── App.jsx
        ├── api/client.js       # Backend API bilan ishlovchi mijoz
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Hero.jsx
        │   ├── Features.jsx
        │   ├── Pricing.jsx
        │   ├── FaqSection.jsx
        │   ├── ContactForm.jsx
        │   ├── ChatWidget.jsx  # OK Chatbot vidjeti
        │   └── Footer.jsx
        └── styles/index.css
```

## Ishga tushirish tartibi

### 1. PostgreSQL bazasini ishga tushirish
**Variant A — Docker orqali (eng oson):**
```bash
docker compose up -d
```

**Variant B — Lokal o'rnatilgan PostgreSQL orqali:**
1. PostgreSQL ichida `ok_landing_db` nomli baza yarating.
2. `backend/.env` faylida `PGUSER`, `PGPASSWORD`, `PGDATABASE` qiymatlarini moslang.

### 2. Kutubxonalarni o'rnatish
```bash
npm run install:all
```

### 3. Bazadagi jadvallarni yaratish (ixtiyoriy — backend ishga tushganda avtomatik bajaradi)
```bash
npm run db:init --prefix backend
```

### 4. Backend va Frontendni ishga tushirish
1-terminalda (Backend — `http://localhost:5000`):
```bash
npm run dev:backend
```

2-terminalda (Frontend — `http://localhost:5173`):
```bash
npm run dev:frontend
```

So'ng brauzerda `http://localhost:5173` manzilini oching!

## Asosiy API Endpointlar
- `GET /api/health` — Server va PostgreSQL ulanish holati
- `POST /api/chat/session` — Yangi suhbat sessiyasini ochish yoki mavjudini yuklash
- `GET /api/chat/history/:sessionId` — Suhbat tarixini olish
- `POST /api/chat/message` — Foydalanuvchi xabarini saqlash va `OK` agent javobini olish
- `DELETE /api/chat/history/:sessionId` — Suhbatni yangilash
- `GET /api/chat/knowledge` — PostgreSQL bilimlar bazasidagi FAQ mavzulari
- `POST /api/leads` — Landing sahifadagi ariza formasini bazaga saqlash
