# OtaQku Task - Awalif Ghotamicha Irfan Saputra

Stack: Next.js 14 (App Router), TypeScript, PostgreSQL + Prisma, Chart.js, Puppeteer, Jest.

## Product Thinking

### Siapa yang akan memakai produk ini

Produk ini dirancang untuk dipakai oleh tiga kelompok utama:

1. **Individu yang ingin self-assessment** orang yang penasaran dengan tingkat pemahamannya seputar self-awareness, gaya kepemimpinan, dan kesehatan otak. Mereka butuh laporan ringkas untuk tahu posisi diri saat ini.
2. **HR, recruiter, atau learning & development team** yang butuh tools cepat untuk mengukur baseline pemahaman kandidat atau karyawan dalam topik soft skill dan pengembangan diri, lalu menyimpan laporannya untuk arsip atau dokumentasi pelatihan.
3. **Trainer, coach, atau lembaga pengembangan SDM** yyang butuh sarana ringan untuk memberikan kuis pre/post-training dan menyerahkan laporan hasil kepada peserta dalam bentuk PDF yang bisa disimpan offline.

Karakteristik bersama: mereka butuh **hasil yang terstruktur, dapat ditelusuri (history), dan portable (PDF)** — bukan sekadar angka skor sesaat.

### Masalah yang diselesaikan

Banyak tools kuis online menampilkan skor di layar lalu hilang begitu tab ditutup. Ini menimbulkan beberapa masalah:

- **Tidak ada laporan terstruktur yang bisa disimpan offline.** Pengguna kesulitan mendokumentasikan progres atau melampirkan hasil ke portofolio belajar.
- **Tidak ada breakdown per soal.** Pengguna hanya tahu skor total, tidak tahu bagian mana yang harus dipelajari ulang.
- **Tidak ada history attempt.** Pengguna tidak bisa membandingkan performa dari waktu ke waktu untuk melihat progres.
- **Visualisasi minim.** Hasil hanya berbentuk angka, tidak ada chart yang membantu pemahaman pola jawaban.
- **Sulit dibagikan.** Pengguna kesulitan membagikan hasil ke orang lain (mentor, HR, pengajar) dalam format profesional.

Aplikasi ini menyelesaikan kelima masalah tersebut dalam satu repo: kuis interaktif, scoring otomatis dengan kategorisasi, breakdown per soal, history lengkap, chart visual di UI, dan PDF lengkap dengan chart yang bisa diunduh.

## Technical Documentation

### Alasan pemilihan stack

| Komponen          | Pilihan                          | Alasan                                                                                                                                                                                      |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | **Next.js 14 (App Router)**      | Full-stack dalam satu repo: UI, API routes, middleware, dan Server Components. Tidak butuh backend terpisah, deployment lebih sederhana.                                                    |
| Bahasa            | **TypeScript**                   | Typessafety dari schema Prisma sampai komponen React. Mengurangi bug runtime dan memudahkan refactor jika suatu saat dibuthkan.                                                             |
| Database          | **PostgreSQL**                   | Database relasional yang mature, mendukung kolom JSON untuk menyimpan opsi jawaban tiap soal, dan mudah di-spin-up via Docker. Sesuai requirement soal "data tersimpan di database".        |
| ORM               | **Prisma**                       | Typesafe queries auto-generated dari schema, migrasi declarative yang mudah dilacak di Git, dan developer experience yang baik. Hemat boilerplate dibanding raw SQL.                        |
| Chart UI          | **Chart.js + react-chartjs-2**   | Library chart standar, ringan, dan mudah dikustomisasi. Pilihan bar chart cocok untuk membandingkan skor per soal.                                                                          |
| Chart PDF         | **chartjs-node-canvas**          | Merender chart yang persis sama di server-side menggunakan konfigurasi Chart.js. Hasil chart di PDF identik dengan UI, tidak ada divergensi visual.                                         |
| PDF generator     | **Puppeteer**                    | Satu-satunya solusi solid untuk menghasilkan PDF dengan chart, font kustom, dan layout CSS yang rumit tanpa bergantung pada layanan eksternal seperti DocRaptor atau PDFShift.              |
| Auth              | **Cookie session (email-based)** | Sesuai scope test yang tidak butuh password penuh. Cookie httpOnly + base64-encoded payload cukup untuk identifikasi pemilik attempt. Lebih ringkas daripada Auth.js untuk kebutuhan ini.   |
| Styling           | **Tailwind CSS**                 | Utility-first, cepat untuk prototipe, dan konsisten tanpa harus mendefinisikan CSS terpisah. Sudah jadi default Next.js scaffold.                                                           |
| Testing           | **Jest + ts-jest**               | Native TypeScript support, ekosistem mock yang matang, dan setup-nya minimal. Cocok untuk unit test fungsi murni (`scoring`, `getCategory`) dan API route handler dengan dependency mocked. |
| Infrastruktur dev | **Docker Compose**               | PostgreSQL bisa dijalankan dengan satu command tanpa mengotori environment lokal. Memenuhi requirement "satu setup command".                                                                |

### Arsitektur singkat

```
+---------------------------------------------------------------+
|                     Next.js 14 App                            |
|                                                               |
|   React (App Router)  <->  Route Handlers  <->  Prisma ORM    |
|                                |                              |
|                          Middleware                           |
|                       (session gate)                          |
|                                |                              |
|                         PostgreSQL (Docker)                   |
|                                                               |
|        Puppeteer + chartjs-node-canvas (server-only)          |
|                       -> PDF dengan chart                     |
+---------------------------------------------------------------+
```

Alur utama:

1. User mendaftar via halaman `/` dengan **nama + email** (upsert ke DB, cookie session di-set).
2. Middleware Next.js memproteksi `/quiz`, `/result`, `/history`. Tanpa session, redirect ke `/`.
3. `GET /api/quiz` mengambil quiz beserta soal — field `correctAnswer` di-strip agar tidak bocor ke client.
4. User submit jawaban ke `POST /api/quiz/submit`. Server menghitung skor, menentukan kategori (Beginner/Intermediate/Advanced), lalu menyimpan `Attempt` + `Answer` ke database.
5. Client diarahkan ke `/result/[id]`. Halaman menampilkan summary, chart Chart.js, insights, dan breakdown per soal. Tombol Download PDF memanggil `/api/result/[id]/pdf`.
6. Endpoint PDF: render chart server-side via chartjs-node-canvas (base64 PNG), build HTML template, lalu Puppeteer mengubahnya menjadi PDF A4 dan stream sebagai `application/pdf`.

### Skema database

```
User (id, email UNIQUE, name, createdAt)
    Attempt (id, userId, quizId, score, maxScore, percentage, category, takenAt)
        Answer (id, attemptId, questionId, selectedAnswer, isCorrect, pointsEarned)

Quiz (id, title, description, createdAt)
    Question (id, quizId, text, options Json, correctAnswer, points, order)
```

Aturan kategorisasi:

| Persentase | Kategori     |
| ---------- | ------------ |
| 0 - 40 %   | Beginner     |
| 41 - 70 %  | Intermediate |
| 71 - 100 % | Advanced     |

### Struktur folder

```
quiz-app/
├── app/
│   ├── api/
│   │   ├── auth/{start,logout}/route.ts
│   │   ├── attempts/route.ts
│   │   ├── quiz/route.ts
│   │   ├── quiz/submit/route.ts
│   │   └── result/[id]/{route.ts, pdf/route.ts}
│   ├── history/page.tsx
│   ├── quiz/page.tsx
│   ├── result/[id]/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/        (LandingForm, QuizForm, ResultChart, DownloadPdfButton, LogoutButton)
├── lib/               (prisma, session, scoring, insights, chartRenderer, pdfTemplate)
├── prisma/            (schema.prisma, seed.ts, migrations/)
├── __tests__/         (scoring.test.ts, api/submit.test.ts)
├── middleware.ts
├── docker-compose.yml
├── next.config.mjs
└── jest.config.ts
```

## Cara Menjalankan Secara Lokal

### Prasyarat

- **Docker Desktop** sedang berjalan
- **Node.js 18+** dan **npm**

### Quick start (satu baris)

```bash
docker compose up -d && npm install && npx prisma migrate deploy && npx prisma db seed && npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### Step-by-step

```bash
# 1. Salin env example (jika belum ada .env)
cp .env.example .env

# 2. Spin up PostgreSQL
docker compose up -d

# 3. Install dependencies
npm install

# 4. Migrate + seed database
npm run setup           # = prisma migrate deploy && prisma db seed

# 5. Jalankan dev server
npm run dev
```

### Catatan penting

- PostgreSQL container map ke port **5433** (bukan 5432) untuk menghindari konflik dengan Postgres bawaan Laragon/sistem. Kalau perlu mengubah, ubah port di `docker-compose.yml` dan `DATABASE_URL` di `.env`.
- Volume `pgdata` membuat data tetap aman walau container dimatikan dengan `docker compose down`. Untuk reset total, jalankan `docker compose down -v`.
- Seed bersifat idempoten: tiap kali `npx prisma db seed` dijalankan, semua attempt, answer, question, dan quiz lama akan dihapus dan dibuat ulang.

### Script yang tersedia

| Script          | Aksi                                                   |
| --------------- | ------------------------------------------------------ |
| `npm run dev`   | Next.js dev server di port 3000                        |
| `npm run build` | Production build                                       |
| `npm start`     | Jalankan production build                              |
| `npm run lint`  | ESLint                                                 |
| `npm test`      | Jalankan Jest test suites (19 tests)                   |
| `npm run setup` | `prisma migrate deploy && prisma db seed` sekali jalan |

### Testing

```bash
npm test
```

Cakupan tes:

- **`__tests__/scoring.test.ts`** — fungsi murni `calculateScore()` dan `getCategory()` lengkap dengan boundary values (0%, 40%, 41%, 70%, 71%, 100%) dan skenario all-correct, all-wrong, partially correct, dan unanswered questions.
- **`__tests__/api/submit.test.ts`** — `POST /api/quiz/submit` dengan Prisma client dan session di-mock. Memvalidasi response shape, status code (200/400/401/404), dan persistensi `Attempt` ke database.

## Known Limitations, Shortcut, dan Trade-off

Beberapa kompromi dilakukan secara sadar agar scope test tetap fokus pada fitur inti:

1. **Puppeteer menambah ukuran dependensi.**
   Chrome binary yang dibawa Puppeteer berukuran besar (~200 MB di `node_modules`). Untuk production di lingkungan serverless seperti Vercel atau AWS Lambda, lebih cocok diganti dengan kombinasi `puppeteer-core` + `@sparticuz/chromium` agar muat di limit deployment.

2. **Session berbasis cookie sederhana, bukan JWT bertanda tangan.**
   Cookie session berisi base64-encoded JSON `{ userId, email, name }`. Tidak ada signing maupun verifikasi tanda tangan. Sesuai scope test ini cukup, tapi untuk production sebaiknya diganti dengan JWT (signed) atau library auth seperti Auth.js / Lucia. Tidak ada CSRF protection eksplisit, hanya mengandalkan `SameSite=Lax`.

3. **Tidak ada rate limiting pada API routes.**
   Endpoint `/api/auth/start` dan `/api/quiz/submit` bisa di-spam. Untuk production tambahkan middleware rate-limit (mis. `@upstash/ratelimit` + Redis, atau cloudflare WAF).

4. **Chart UI dan chart PDF di-generate terpisah.**
   UI memakai `react-chartjs-2` (browser canvas) sedangkan PDF memakai `chartjs-node-canvas` (Node canvas). Walau konfigurasinya mirror, ada perbedaan minor pada font rendering dan anti-aliasing. Trade-off ini diambil karena render chart di browser lalu mengirim ke server akan menambah kompleksitas dan latency.

5. **Tidak ada validasi anti-cheat.**
   Pengguna bisa membuka devtools dan melihat payload, atau memanggil `/api/quiz/submit` langsung dengan jawaban hasil tebakan. Aplikasi ini diposisikan sebagai self-assessment, bukan ujian terkontrol. Untuk skenario ujian sungguhan, perlu mekanisme tambahan: server-rendered question reveal, time limit, proctoring, dsb.

6. **Tidak ada multi-tenant atau peran admin.**
   Semua user setara, tidak ada admin yang bisa membuat quiz baru lewat UI. Quiz hanya dibuat melalui seed atau Prisma Studio. Untuk produk sebenarnya, perlu role-based access control dan UI manajemen quiz.

7. **Bahasa hardcoded ke Bahasa Indonesia di UI.**
   Tidak menggunakan i18n library. Untuk multi-bahasa perlu integrasi `next-intl` atau setara.

8. **Migrasi database memakai `migrate dev` di lokal.**
   Untuk production sebaiknya `prisma migrate deploy` saja (tanpa pembuatan migrasi otomatis). Script `npm run setup` sudah mengikuti pola production-friendly ini.

9. **Container Postgres pakai port 5433.**
   Shortcut yang diambil agar tidak bentrok dengan Postgres bawaan Laragon di mesin developer. Berbeda dari konvensi default 5432 yang biasa diharapkan reviewer.

10. **Tidak ada CI/CD, monitoring, atau logging terstruktur.**
    Logging hanya menggunakan `console.error` standar. Untuk production sebaiknya dipasang Sentry/Datadog dan pipeline GitHub Actions untuk run lint + test otomatis.

## Constraint Checklist

- Aplikasi berjalan dengan satu setup command (lihat Quick start di atas).
- Data tersimpan di PostgreSQL via Prisma (bukan in-memory).
- PDF dapat diunduh sebagai file `.pdf` (Content-Type `application/pdf`, Content-Disposition attachment).
- Chart muncul di UI (Chart.js) dan di dalam PDF (chartjs-node-canvas, base64 PNG di `<img>`).
- User hanya bisa melihat hasil miliknya sendiri (ownership check pada GET /api/result/[id], halaman result me-trigger `notFound()` untuk attempt orang lain, dan endpoint PDF mengembalikan 403 untuk user lain).
- Minimal 5 soal kuis tersedia — 10 soal Brain & Self-Potential Quiz dari seed.
- Semua attempt tersimpan, user bisa retake unlimited dan history menampilkan semuanya.
- README lengkap (file ini).
- Repository public siap di-push.
