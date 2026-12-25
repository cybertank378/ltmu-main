# RESOLVED — Daftar Utang Teknis & Isu yang Sudah Diselesaikan

- **Validator Environment (`src/core/config/env.ts`):** `src/core/env.ts` dihapus; seluruh konfigurasi terpusat dengan fail-fast validation di produksi.
- **Docker, Traefik & PgBouncer:** Direktori `nginx/`, `infra/`, dan `ecosystem.config.cjs` dibersihkan; `Dockerfile` port `4000` & `prisma.config.ts` (`DIRECT_URL`) selaras.
- **Template `.env.example`:** Tersedia dengan format URL plain valid tanpa `SEED_*_PASSWORD`.
- **CI/CD GitHub Actions:** `.github/workflows/ci.yml` menjalankan `npm ci`, `npx prisma generate`, `npm run lint`, `npm run test`, `npm run build`.
- **Header CSP Tunggal:** CSP statis `'unsafe-inline'` dihapus dari `next.config.ts`; dikelola tunggal oleh `src/proxy.ts` dengan nonce dinamis.
- **Seeding Konsolidasi:** Duplikasi `prisma/seed/seed.ts` dihapus; terpusat di `prisma/seed.ts`.
- **RBAC 2 Peran:** `BENDAHARA`, `PENGURUS_MASJID`, dan komponen lama dibersihkan; resmi hanya `SUPER_ADMIN` dan `ADMIN_LTMNU`.
- **Cakupan `src/shared-ui`:** Aktif diperiksa penuh oleh Biome, TypeScript, dan Vitest.
- **Gap Integrasi UI <-> API:** Ditutup 100% (`/direktori`, Bursa Hibah, Trash/Restore, dokumen privat, Multi-Wallet `FinanceLedger`, `/dashboard/premium`, `/tv`).
- **Pre-Release Check Tahap 1–6:**
  - `npm run test` lulus penuh (`65/65` test file, `159/159` test passed).
  - `/api/auth/dev-login` terverifikasi menolak HTTP `403 Forbidden` saat `NODE_ENV=production` (`AuthBffController.ts` & `AuthBffController.spec.ts`).
  - `prisma.config.ts` memprioritaskan `DIRECT_URL` (melewati PgBouncer) dan `.env.example` memuat 17 key produksi tanpa nilai rahasia hardcoded.
  - `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/DATABASE.md`, dan `docs/DEPLOYMENT.md` (diselaraskan ke `docker-compose-ltmu.yml`, service `ltmnu-portal`, serta `dokploy-network` + `saas-db-network`) sudah sinkron 100%.
  - `ContentEntity.ts` bersih di Biome (`0 error, 0 info`, mempertahankan `public constructor` dengan `biome-ignore` agar tidak memicu `TS2674`) dan `"!backups"` ditambahkan ke `biome.json`.
  - Konsolidasi modul domain **Fase 1–5** (`content` → `cms`, ekstraksi `directory`, util bersama, serta skrip backfill idempoten `cashbook`, `donation`, dan `publications`) & dokumentasi `docs/CONSOLIDATION_PLAN.md` selesai.
