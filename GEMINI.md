# GEMINI.md — Panduan Konteks Khusus Gemini

File ini menyediakan ringkasan operasional cepat agar Gemini dapat langsung memahami arsitektur, konvensi, dan prioritas perbaikan pada repositori **Portal PC LTMNU Kota Tangerang (`ltmu-main`)**.

## Ringkasan Proyek
- **Nama Aplikasi:** Portal PC LTMNU Kota Tangerang (`ltmnukotatangerang.com`) & Ekosistem Multi-Tenant Wildcard Subdomain (`*.ltmnukotatangerang.com`).
- **Runtime & Stack:** Next.js 16.5.1 (App Router, `output: "standalone"`, `cacheComponents: true`, `reactCompiler: true`), React 19.3.1, Prisma 7.10.1 (`@prisma/adapter-pg`), PostgreSQL 16, Biome 2.4.2, Vitest 5.1.2.
- **Port & Runtime:** Dev/start lokal di port `4000`; produksi berjalan di dalam **Docker + Traefik** pada network eksternal `saas-network` & `saas-db-network` (folder `nginx/` dan `infra/` telah dihapus).
- **Pola Arsitektur:** Hexagonal Architecture per modul di `src/modules/` (23 modul), Atomic Design UI di `src/sections/` dan `src/shared-ui/`, Dependency Injection di `src/core/di/container.ts` dan `_factory.ts`.

## Aturan Interaksi & Eksekusi
1. **Bahasa:** Gunakan Bahasa Indonesia untuk dokumentasi, komentar bisnis, dan pesan UI; gunakan Bahasa Inggris untuk penamaan simbol kode (class, interface, file, tipe, dan skema Prisma).
2. **Keamanan Wajib:**
   - Setiap mutasi di Server Actions maupun Route Handlers wajib memanggil guard sesi & otorisasi (`requireAdminSession`, `policyEngine`, `scopeGuard`).
   - Jangan pernah menonaktifkan verifikasi HMAC pada webhook pembayaran/QRIS.
   - Jangan pernah membiarkan endpoint `/api/auth/dev-login` aktif pada `NODE_ENV=production`.
3. **Prioritas Perbaikan (Lihat `docs/MEMORY.md` & `docs/API_UI_INTEGRATION_AUDIT.md`):**
   - Konsolidasikan duplikasi `src/core/env.ts` & `src/core/config/env.ts` serta `prisma/seed.ts` & `prisma/seed/seed.ts`.
  - Selaraskan `Dockerfile` & `docker-compose.yml` untuk stack Docker + Traefik (`saas-network`, `saas-db-network`) tanpa bentrok port host dengan `takmir-digital-app`.
   - Tambahkan `.env.example` dan workflow CI/CD (`.github/workflows/ci.yml`).
   - Lengkapi halaman UI untuk alur SSO Auth (`/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/change-password`) serta antarmuka modul Premium (ZISWAF, Kurban QR, Inventaris Hibah, Booking Fasilitas).
   - Hilangkan tumpang-tindih domain antara `cashbook` vs `finance` dan `cms` vs `content` vs `publications` vs `editorial`.

## Peta Cepat Direktori
- `src/app/(public)/` — Halaman publik & landing multi-bahasa (`[locale]`), profil, program, publikasi, kontak, `/tv`.
- `src/app/(protected)/dashboard/` — 12 halaman panel admin CMS & transparansi.
- `src/app/api/` — 40 REST API route handlers.
- `src/modules/` — 23 modul domain bisnis.
- `src/security/` — RBAC/ABAC (`policyEngine.ts`, `scopeGuard.ts`, `fieldGuard.ts`, `rateLimiter.ts`, `adminSession.ts`).
- `src/proxy.ts` — Edge/Proxy resolver untuk wildcard subdomain tenant dan injeksi header keamanan CSP Nonce.
- `docs/` — Dokumentasi terstruktur lengkap (`PRD`, `ARCHITECTURE`, `DATABASE`, `API`, `API_UI_INTEGRATION_AUDIT`, `DESIGN`, `DEPLOYMENT`, `DECISIONS`, `PHASES`, `RULES`, `MEMORY`).
