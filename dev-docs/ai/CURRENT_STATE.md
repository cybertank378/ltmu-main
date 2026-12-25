# CURRENT_STATE — Status Aktual Proyek (`ltmu-main`)

> Diperbarui berdasarkan audit dokumentasi `docs/*.md` (Tahap 1–8 Selesai).

## 1. Status Fase Pengembangan
- **Fase 1 (Core Hexagonal & BFF SSO Proxy):** Selesai (`/login` SSO aktif; siklus akun didelegasikan ke Takmir Digital).
- **Fase 2 (Security ISO 27001, OWASP, RBAC/ABAC & Private Files):** Selesai (CSP nonce tunggal di `src/proxy.ts`, `/api/auth/dev-login` 403 di produksi).
- **Fase 3 (CMS, Profil, Direktori Masjid & CSV Export):** Selesai (13 halaman dashboard + `/direktori` interaktif).
- **Fase 4 (Hybrid Crowdfunding — Donasi Uang & Bursa Hibah Barang):** Selesai (`approve` / `handover` + dokumen privat `/api/files/[documentId]`).
- **Fase 5 (UI Responsive Premium & Company Profile):** Selesai (Mermaid org chart, Recharts, TipTap 3 editor).
- **Fase 6 (Multi-Tenant Subdomain & Keuangan Multi-Wallet):** Selesai (`TenantResolver` + `FinanceLedger` di `/dashboard/keuangan`).
- **Fase 7 (Ekosistem Premium — ZISWAF, Kurban QR, Inventaris, Booking, TV):** Selesai (`/dashboard/premium` 4 tab + `/tv`).
- **Fase 8 (Hardening, Konsolidasi & Go-Live Readiness):** Selesai (`env.ts`, `seed.ts`, `Dockerfile` port 4000, `docker-compose-ltmu.yml` pada `dokploy-network` & `saas-db-network`, `.env.example`, CI GitHub Actions, `src/shared-ui` masuk lint/tsc/test, dan `docs/CONSOLIDATION_PLAN.md`).

## 2. Statistik Kualitas & Integrasi
- **Gap Integrasi UI <-> API:** 0 endpoint kritis tersisa.
- **Unit Test:** `65/65 test file (159/159 test passed)` via Vitest.
- **Linter:** Biome 2.4.2 aktif — `npx biome lint src prisma scripts tests` bersih (`0 error`, `0 info` pada `ContentEntity.ts`, dan `!backups` sudah ditambahkan ke `biome.json`).
- **Rencana Konsolidasi Modul Legacy:** Lihat `docs/CONSOLIDATION_PLAN.md` sebagai acuan konsolidasi rilis mayor berikutnya (Fase 1 `content` → `cms` dan Fase 2 ekstraksi `directory` sudah selesai; skrip backfill idempoten Fase 3–5 sudah tersedia).

## 3. Catatan Go-Live
Seluruh item verifikasi lokal (Tahap 1–6) sudah lulus; tersisa verifikasi runtime langsung di server produksi Dokploy VPS (`.env` riil, jaringan `dokploy-network` & `saas-db-network`, redirect 301 apex → www, dan `/api/health` HTTP 200).
