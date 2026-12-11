# Dompetku

**Dompetku** adalah aplikasi web manajemen keuangan pribadi berbasis **PERN Stack** (PostgreSQL, Express, React, Node.js) yang dilengkapi analisis keuangan cerdas menggunakan **Google Gemini AI**. Dirancang dengan antarmuka modern berbahasa Indonesia yang mendukung **Light Mode** dan **Dark Mode**, serta responsif untuk desktop, tablet, dan mobile.

---

## Fitur Utama

- **Autentikasi Pengguna:** Registrasi dan login aman menggunakan JWT (`jsonwebtoken`) dan hashing password (`bcryptjs`).
- **Dashboard Keuangan:** Ringkasan total pemasukan, pengeluaran, saldo bersih, serta visualisasi grafik tren bulanan dan rincian kategori.
- **Manajemen Transaksi:** Catat pemasukan dan pengeluaran lengkap dengan filter kategori, tipe transaksi, pencarian, dan rentang tanggal.
- **Anggaran (Budget):** Atur batas anggaran bulanan atau mingguan per kategori dengan indikator progres real-time.
- **Kategori Kustom:** Dilengkapi 17 kategori bawaan berbahasa Indonesia, serta dukungan membuat, mengubah, dan menghapus kategori sendiri.
- **AI Financial Insights:** Analisis pola pengeluaran, tingkat tabungan, dan rekomendasi keuangan personal menggunakan Google Gemini API.
- **Tema & Pengalaman UI:** Mendukung tema Terang, Gelap, dan mengikuti sistem, lengkap dengan animasi transisi halaman dan navigasi mobile.

---

## Tech Stack

### Frontend
- **Framework & Build:** React 19, Vite
- **Styling & Animasi:** Tailwind CSS v4, Motion, Lucide React
- **Routing & State/HTTP:** React Router v7, Axios, React Hot Toast
- **Visualisasi Data:** Recharts, date-fns

### Backend
- **Runtime & Framework:** Node.js (ES Modules), Express 5
- **Database:** PostgreSQL (Neon Serverless Postgres) via `pg`
- **Keamanan:** `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **AI Integration:** Google GenAI SDK (`@google/genai`)

---

## Struktur Proyek

```text
Dompetku/
├── backend/
│   ├── controllers/      # Logika endpoint API (auth, transaksi, kategori, budget, dashboard, AI insights)
│   ├── middleware/       # Middleware autentikasi JWT
│   ├── routes/           # Definisi route Express
│   ├── scripts/          # Script migrasi (migrate.js) & seed data demo (seed.js)
│   ├── sql/              # Skema tabel PostgreSQL (schema.sql)
│   ├── utils/            # Helper kategori default & integrasi Gemini AI
│   ├── db.js             # Konfigurasi koneksi PostgreSQL pool
│   └── server.js         # Entry point server Express
└── frontend/
    └── dompetku/
        └── src/
            ├── components/   # Komponen UI reusable (Sidebar, Topbar, Modal, Chart, ThemeToggle, dll.)
            ├── context/      # AuthContext & ThemeContext
            ├── lib/          # Konfigurasi Axios (VITE_API_URL)
            ├── pages/        # Halaman Login, Register, Dashboard, Transactions, Budgets, Categories, Insights
            └── utils/        # Helper format mata uang & tanggal
```

---

## Cara Menjalankan Secara Lokal

### 1. Clone Repository
```bash
git clone https://github.com/siisall/Dompetku.git
cd Dompetku
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Buat file `.env` di dalam folder `backend/` dan isi konfigurasi berikut:
```env
PORT=8000
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
JWT_SECRET=isi_dengan_secret_key_acak_yang_kuat
GEMINI_API_KEY=isi_dengan_api_key_gemini_kamu
```

Jalankan migrasi database (dan seed data demo jika diperlukan):
```bash
npm run migrate
# Opsional: isi data demo
npm run seed
```

Jalankan server backend:
```bash
npm run dev
```
Backend akan berjalan di `http://localhost:8000`.

### 3. Setup Frontend
Buka terminal baru dari root project:
```bash
cd frontend/dompetku
npm install
```

*(Opsional)* Buat file `.env` di `frontend/dompetku/` jika backend berjalan di URL selain `http://localhost:8000/api`:
```env
VITE_API_URL=http://localhost:8000/api
```

Jalankan aplikasi frontend:
```bash
npm run dev
```
Frontend dapat diakses di `http://localhost:5173`.
