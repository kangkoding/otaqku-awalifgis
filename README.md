# Quiz & Report App — OtaQku Technical Test

Sistem kuis online dengan **laporan performa lengkap** dan **PDF export** ber-chart yang di-render server-side.

Stack: **Next.js 14** (App Router) · **TypeScript** · **PostgreSQL + Prisma** · **Chart.js / chartjs-node-canvas** · **Puppeteer** · **Jest**.

---

## Product Thinking

### Deskripsi produk

Aplikasi kuis end-to-end yang memungkinkan pengguna mengerjakan soal pilihan ganda lalu mendapatkan **laporan performa terstruktur**: skor numerik, kategori (Beginner/Intermediate/Advanced), insights teks, chart visual, dan riwayat semua attempt. Hasil kuis bisa diunduh sebagai **PDF lengkap dengan chart di dalamnya** sehingga mudah disimpan atau dibagikan.

### Target pengguna

- **Siswa & peserta pelatihan** yang butuh self-assessment cepat dengan laporan yang bisa dilampirkan ke portofolio belajar.
- **HR / recruiter** untuk pre-screening kandidat dengan output laporan yang bisa dilampirkan ke ATS.
- **Pengajar / lembaga kursus** yang mau memberikan kuis cepat dan punya rekap performa per peserta.

### Problem yang diselesaikan

Tools assessment online umumnya hanya menampilkan skor di layar. Tidak ada cara mudah untuk:

1. Mendapatkan laporan terstruktur yang bisa **disimpan offline** (PDF dengan chart).
2. Melihat **breakdown per soal** untuk tahu di mana harus belajar lagi.
3. Melacak **history attempt** untuk melihat progres dari waktu ke waktu.

Aplikasi ini menyediakan ketiganya dalam satu repo yang bisa di-deploy sendiri, tanpa bergantung pada layanan PDF eksternal.

---

## Technical Documentation

### Arsitektur

```
┌───────────────────────────────────────────────────────────────────┐
│                          Next.js 14 App                            │
│                                                                    │
│  ┌──────────────┐    ┌──────────────────┐   ┌──────────────────┐  │
│  │  React (UI)  │ ←→ │  Route Handlers  │ ↔ │   Prisma Client  │  │
│  │  App Router  │    │  /api/*          │   │                  │  │
│  └──────────────┘    └──────────────────┘   └────────┬─────────┘  │
│         ↑                     ↑                       │            │
│         │            ┌────────┴────────┐              │            │
│         │            │  Middleware     │              ↓            │
│         │            │  (session gate) │       ┌─────────────┐    │
│         │            └─────────────────┘       │ PostgreSQL  │    │
│         │                                       │  (Docker)   │    │
│         │            ┌─────────────────┐       └─────────────┘    │
│         │            │ Puppeteer       │                           │
│         │  ←─PDF──←  │ + chartjs-node- │                           │
│         │            │   canvas        │                           │
│         │            └─────────────────┘                           │
│         │                                                          │
│  Cookie session (httpOnly, base64-encoded { userId, email, name }) │
└───────────────────────────────────────────────────────────────────┘
```

Flow utama:

1. User login dengan **nama + email** (upsert user, tanpa password) → cookie session di-set.
2. Middleware Next.js memproteksi `/quiz`, `/result`, `/history` — tanpa session, redirect ke `/`.
3. Quiz di-fetch tanpa field `correctAnswer` → user submit → server menghitung skor & kategori → simpan `Attempt` + `Answer`.
4. Halaman result menampilkan chart UI (Chart.js + react-chartjs-2). Tombol "Download PDF" memanggil `/api/result/[id]/pdf`:
   - Server merender chart yang sama via `chartjs-node-canvas` → base64 PNG.
   - HTML template diisi dengan data + image base64.
   - Puppeteer mengubah HTML menjadi PDF A4 → di-stream sebagai `application/pdf`.

### Tech stack & alasan pemilihan

| Layer       | Library                        | Alasan                                                                                                                                    |
| ----------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Framework   | **Next.js 14**                 | Full-stack dalam satu repo, API routes built-in, Server Components untuk fetch DB tanpa expose data sensitif, middleware untuk auth gate. |
| Bahasa      | **TypeScript**                 | Type-safety ujung-ke-ujung dari schema Prisma sampai komponen React.                                                                      |
| ORM         | **Prisma**                     | Type-safe queries auto-generated dari schema, migrasi declarative, DX yang baik.                                                          |
| Database    | **PostgreSQL**                 | Mature, mendukung JSON column (untuk `options` tiap soal), mudah di-spin-up via Docker.                                                   |
| Chart UI    | **Chart.js + react-chartjs-2** | Standar industri, ringan, identik antara UI dan PDF.                                                                                      |
| Chart PDF   | **chartjs-node-canvas**        | Render chart yang **sama** dengan UI di server (canvas API). Tidak ada divergence visual.                                                 |
| PDF         | **Puppeteer**                  | Satu-satunya pilihan solid untuk PDF dengan chart **tanpa** bergantung layanan eksternal. Dukungan CSS dan font penuh.                    |
| Auth        | Cookie session                 | Email-based, sederhana, sesuai scope test. Tidak butuh OAuth / library berat.                                                             |
| Testing     | **Jest + ts-jest**             | Native TypeScript support, mock-friendly, sudah teruji di ekosistem Next.js.                                                              |
| Infra lokal | **Docker Compose**             | Postgres satu command, tidak mengotori environment lokal.                                                                                 |

### Struktur folder kunci

```
quiz-app/
├── app/
│   ├── api/
│   │   ├── auth/{start,logout}/route.ts      # session cookie
│   │   ├── attempts/route.ts                  # history user
│   │   ├── quiz/route.ts                      # GET quiz (tanpa correctAnswer)
│   │   ├── quiz/submit/route.ts               # POST submit + scoring
│   │   └── result/[id]/{route.ts,pdf/route.ts}
│   ├── history/page.tsx
│   ├── quiz/page.tsx
│   ├── result/[id]/page.tsx
│   ├── layout.tsx
│   └── page.tsx                               # landing + form login
├── components/
│   ├── LandingForm.tsx, LogoutButton.tsx
│   ├── QuizForm.tsx
│   ├── ResultChart.tsx
│   └── DownloadPdfButton.tsx
├── lib/
│   ├── prisma.ts                              # singleton client
│   ├── session.ts                             # cookie session helpers
│   ├── scoring.ts                             # pure scoring + getCategory
│   ├── insights.ts                            # rule-based insights
│   ├── chartRenderer.ts                       # server-side chart → base64
│   └── pdfTemplate.ts                         # HTML template untuk PDF
├── prisma/
│   ├── schema.prisma                          # User, Quiz, Question, Attempt, Answer
│   └── seed.ts                                # 1 quiz, 8 soal
├── __tests__/
│   ├── scoring.test.ts                        # pure scoring tests
│   └── api/submit.test.ts                     # API route w/ mocked Prisma
├── middleware.ts                              # proteksi /quiz, /result, /history
├── docker-compose.yml                         # Postgres lokal
├── jest.config.ts
└── next.config.mjs                            # serverComponentsExternalPackages
```

### Skema database

```
User (id, email UNIQUE, name, createdAt)
  └── Attempt (id, userId, quizId, score, maxScore, percentage, category, takenAt)
        └── Answer (id, attemptId, questionId, selectedAnswer, isCorrect, pointsEarned)

Quiz (id, title, description, createdAt)
  └── Question (id, quizId, text, options Json, correctAnswer, points, order)
```

### Categorization rule

| Persentase | Kategori     |
| ---------- | ------------ |
| 0–40 %     | Beginner     |
| 41–70 %    | Intermediate |
| 71–100 %   | Advanced     |

---

## How to run locally (SATU command)

Pastikan **Docker** sudah running dan **Node 18+** terinstall.

```bash
docker compose up -d && npm install && npx prisma migrate dev && npx prisma db seed && npm run dev
```

Kemudian buka [http://localhost:3000](http://localhost:3000).

> Catatan: project ini me-map Postgres ke `localhost:5433` (bukan 5432) untuk menghindari konflik dengan Postgres lain di host. Sesuaikan `DATABASE_URL` di `.env` jika perlu.

### Setup terstruktur

```bash
# 1. Clone & install
git clone <repo-url> quiz-app
cd quiz-app
npm install

# 2. Salin env example
cp .env.example .env

# 3. Spin up database
docker compose up -d

# 4. Migrate + seed
npm run setup       # = prisma migrate deploy && prisma db seed

# 5. Run dev server
npm run dev
```

### Scripts

| Script          | Aksi                                                   |
| --------------- | ------------------------------------------------------ |
| `npm run dev`   | Next.js dev server di port 3000                        |
| `npm run build` | Production build                                       |
| `npm start`     | Jalankan production server                             |
| `npm run lint`  | ESLint                                                 |
| `npm test`      | Jest test suites                                       |
| `npm run setup` | `prisma migrate deploy && prisma db seed` sekali jalan |

---

## Testing

```bash
npm test
```

Cakupan tes:

- **`__tests__/scoring.test.ts`** — `calculateScore()` dan `getCategory()` lengkap dengan boundary values (0%, 40%, 41%, 70%, 71%, 100%) dan skenario all-correct, all-wrong, partially correct, unanswered.
- **`__tests__/api/submit.test.ts`** — `POST /api/quiz/submit` dengan Prisma + session di-mock. Memvalidasi response shape, status code (200/400/401/404), dan persistensi `Attempt`.

19 test cases, semuanya passing.

---

## Known limitations & trade-offs

- **Puppeteer menambah ukuran bundle**: Chrome binary ~200 MB di `node_modules`. Untuk production di serverless, ganti ke `@sparticuz/chromium` atau gunakan Playwright dengan binary terpisah.
- **Session cookie sederhana** (base64 JSON, bukan JWT bertanda tangan). Tidak ada CSRF protection eksplisit, mengandalkan `SameSite=Lax`. Untuk production skala besar, ganti ke JWT bertanda tangan + library auth seperti Auth.js.
- **Tidak ada rate limiting** pada API routes. Untuk produksi tambahkan middleware seperti `@upstash/ratelimit`.
- **Chart UI vs chart PDF di-generate terpisah**. Walau diberi konfigurasi yang sama, ada perbedaan minor karena UI pakai `react-chartjs-2` (browser canvas) sedangkan PDF pakai `chartjs-node-canvas` (Node canvas).
- **Tidak ada validasi anti-cheat** (membuka devtools, menjawab via API langsung). Aplikasi ini fokus pada self-assessment, bukan ujian terkontrol.
- **Bahasa hardcoded** ke Bahasa Indonesia di UI. Untuk multilang, perlu `next-intl` atau serupa.
- **Database migrations** menggunakan `migrate dev` lokal. Untuk production gunakan `migrate deploy`.

---

## Constraint check (dari soal)

- [x] App berjalan dengan satu setup command (lihat di atas).
- [x] Data tersimpan di PostgreSQL via Prisma, bukan in-memory.
- [x] PDF didownload sebagai file `.pdf` (Content-Disposition: attachment, MIME `application/pdf`).
- [x] Chart muncul di UI (Chart.js) dan di dalam PDF (chartjs-node-canvas → base64 → `<img>` di HTML → Puppeteer).
- [x] User hanya bisa melihat result miliknya sendiri (ownership check pada `GET /api/result/[id]` dan `GET /api/result/[id]/pdf`, halaman result `notFound()` jika bukan milik user).
- [x] 8 soal kuis tersedia dari seed (≥ 5 yang dipersyaratkan).
- [x] Semua attempt tersimpan — user bisa retake unlimited dan history menampilkan semuanya.
- [x] README lengkap (file ini).
- [x] Repository public (lihat URL di github setelah `git push`).
