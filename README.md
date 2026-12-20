# Portal PC LTMNU Kota Tangerang (`ltmnukotatangerang.com`)

Ekosistem digital terintegrasi untuk **Pengurus Cabang Lembaga Takmir Masjid Nahdlatul Ulama (PC LTMNU) Kota Tangerang** yang dibangun menggunakan **Next.js 16.5.1 (App Router)**, **React 19.3**, **TypeScript 5**, **Tailwind CSS 4**, dan **PostgreSQL + Prisma 7** dengan pola **Clean / Hexagonal Architecture (Ports & Adapters)**.

## Fitur Utama

1. **SSO BFF Auth Proxy & Local Admin Auth** — Integrasi server-to-server ke `takmirdigital.ltmnukotatangerang.com` (`HttpOnly` cookie lintas subdomain `.ltmnukotatangerang.com`) serta autentikasi lokal berbasis Argon2id + JWT (`jose`).
2. **CMS & Profil Organisasi Multi-Bahasa (`id` / `en`)** — Manajemen Hero Slider, Profil Organisasi, Struktur Pengurus (Mermaid Org Chart), Timeline Sejarah, Program Prioritas, Jadwal Kegiatan, Publikasi (TipTap Rich Text + Draft Mode), Galeri, dan Pengaturan Situs.
3. **Direktori Masjid & Ekspor CSV** — Data 13 Kecamatan dan 104 Kelurahan Kota Tangerang dengan ekspor CSV UTF-8 BOM.
4. **Hybrid Crowdfunding** — Donasi uang (webhook HMAC) dan Bursa Hibah Barang Antar-Masjid/Mushola (klaim, approval, dan serah terima).
5. **Transparansi Keuangan & Kas** — Buku kas organisasi, buku besar multi-dompet (Infaq, Zakat, Wakaf, Pembangunan), laporan mingguan, dan webhook QRIS.
6. **Multi-Tenant Wildcard Subdomain Premium (`*.ltmnukotatangerang.com`)** — Resolusi tenant otomatis di `src/proxy.ts` untuk layanan ZISWAF, Kurban QR, Inventaris Aset & Hibah, Booking Fasilitas, dan Layar TV Masjid (`/tv`).
7. **Audit Log & Rollback** — Pencatatan perubahan entitas dan fitur pemulihan (rollback) di dashboard admin.

## Stack Teknologi

| Lapisan | Teknologi |
| :--- | :--- |
| Framework | Next.js 16.5.1 (App Router, Standalone Output, React Compiler, `cacheComponents`) |
| UI & Styling | React 19.3.1, Tailwind CSS 4.3.3, Radix UI Slot, Lucide React, Recharts, Mermaid, TipTap 3 |
| Database & ORM | PostgreSQL 16, Prisma 7.10.1 (`@prisma/adapter-pg`, `pg`) |
| Validasi & Keamanan | Zod 4, Argon2, Jose (JWT), RBAC/ABAC Policy Engine, CSP Nonce, Rate Limiter |
| Storage | Cloudflare R2 / S3 (`@aws-sdk/client-s3`) & Local Storage + Sharp (WebP) |
| Email | Nodemailer (SMTP) |
| Quality & Testing | Biome 2.4.2 (Lint & Format), Vitest 5.1.2 (59 test suites) |

## Menjalankan Secara Lokal

### Prasyarat
- Node.js 22+
- PostgreSQL 16+
- npm 10+

### Langkah Instalasi

```bash
# 1. Install dependensi
npm ci

# 2. Siapkan environment variables (salin dari panduan di docs/DEPLOYMENT.md)
cp .env.example .env

# 3. Generate Prisma Client & jalankan migrasi
npx prisma generate
npx prisma migrate deploy

# 4. Jalankan seeding (Master Wilayah + Akun Admin & Konten Awal)
npm run prisma:seed
npx tsx prisma/seed.ts

# 5. Jalankan development server (port 4000)
npm run dev
```

Buka `http://localhost:4000` di browser.

## Perintah Penting

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan Next.js dev server pada port `4000` |
| `npm run build` | Build produksi standalone (`next build`) |
| `npm run start` | Menjalankan production server pada port `4000` |
| `npm run lint` | Menjalankan `biome check` |
| `npm run format` | Menjalankan `biome format --write` |
| `npm run test` | Menjalankan seluruh unit test dengan Vitest |
| `npm run prisma:generate` | Regenerasi Prisma Client ke `src/generated/prisma` |
| `npm run prisma:seed` | Menjalankan seeding data master wilayah (`prisma/seed/seed.ts`) |

## Indeks Dokumentasi

Seluruh dokumentasi teknis terpusat di folder `docs/`:

- [`docs/PRD.md`](./docs/PRD.md) — Spesifikasi Kebutuhan Produk & Fungsional
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Arsitektur Hexagonal, Multi-Tenant & Struktur Modul
- [`docs/DATABASE.md`](./docs/DATABASE.md) — Skema Database (38 Model Prisma, 31 Enum & Strategi Seeding)
- [`docs/API.md`](./docs/API.md) — Referensi 40 REST API Endpoints & 7 Modul Server Actions
- [`docs/API_UI_INTEGRATION_AUDIT.md`](./docs/API_UI_INTEGRATION_AUDIT.md) — Audit Integrasi API ↔ UI & Daftar Gap
- [`docs/DESIGN.md`](./docs/DESIGN.md) — Sistem Desain, Tipografi, Warna & Pola Komponen Atomic
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — Panduan Deployment (Docker, Traefik Wildcard, Network Eksternal, Backup & Env)
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — Architecture Decision Records (ADR)
- [`docs/PHASES.md`](./docs/PHASES.md) — Peta Jalan & Fase Pengembangan
- [`docs/RULES.md`](./docs/RULES.md) — Standar Coding, Keamanan (ISO 27001 / OWASP) & Konvensi Git
- [`docs/MEMORY.md`](./docs/MEMORY.md) — Konteks Proyek, Temuan Audit & Daftar Utang Teknis
