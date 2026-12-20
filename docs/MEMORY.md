# Project Memory, Audit Findings & Technical Debt (`MEMORY.md`)

Dokumen ini merekam status akhir audit teknis terhadap repositori `cybertank378/ltmu-main` setelah penyelesaian **Tahap 1–6**.

## 1. Utang Teknis yang Sudah Diselesaikan

### A. Konfigurasi & Infrastruktur
1. **Konsolidasi Validator Environment (`src/core/config/env.ts`):**
   - **Selesai:** `src/core/env.ts` telah dihapus; seluruh konfigurasi kini terpusat di [env.ts](file:///d:/Project/Website/ltmu/src/core/config/env.ts) dengan dukungan `DATABASE_URL` + `DIRECT_URL`, `STORAGE_ROOT`, URL kanonik `https://www.ltmnukotatangerang.com`, serta validasi *fail-fast* pada `NODE_ENV=production`.
2. **Penyelarasan Docker Compose, Traefik & PgBouncer:**
   - **Selesai:** Direktori `nginx/`, `infra/`, dan `ecosystem.config.cjs` sudah bersih/dihapus.
   - **Selesai:** `Dockerfile` konsisten pada `PORT=4000`, `EXPOSE 4000`, dan `HEALTHCHECK http://127.0.0.1:4000/api/health`.
   - **Selesai:** `docker-compose.yml` menggunakan `ltmnu-portal-app` (`127.0.0.1:4001:4000`), external networks `saas-network` & `saas-db-network`, `DATABASE_URL` + `DIRECT_URL`, volume `/app/storage/uploads` & `/app/storage/private`, serta label Traefik `ltmnu-www` dan redirect permanen 301 `ltmnu-apex` → `https://www.ltmnukotatangerang.com`.
   - **Selesai:** `prisma.config.ts` memprioritaskan `DIRECT_URL` untuk migrasi langsung ke `saas-postgres:5432` melewati PgBouncer.
3. **Template `.env.example`:**
   - **Selesai:** `.env.example` tersedia dengan format URL plain valid untuk `APP_URL`, `NEXT_PUBLIC_PORTAL_URL`, dan `R2_ENDPOINT`, serta tanpa variabel `SEED_*_PASSWORD`.
4. **CI/CD Pipeline (`.github/workflows/ci.yml`):**
   - **Selesai:** Menjalankan `npm ci`, `npx prisma generate`, `npm run lint`, `npm run test`, dan `npm run build` pada branch `main` dan `dev`.
5. **Konsolidasi Header CSP:**
   - **Selesai:** CSP statis `'unsafe-inline'` dihapus dari `next.config.ts`. Header `Content-Security-Policy` kini dikelola tunggal oleh `src/proxy.ts` dengan nonce dinamis.

### B. Database, Seeding & RBAC
6. **Konsolidasi Script Seeding (`prisma/seed.ts`):**
   - **Selesai:** Duplikasi `prisma/seed/seed.ts` telah dihapus; seluruh master wilayah (13 kecamatan & 104 kelurahan) dan default CMS dijalankan terpadu lewat `npm run prisma:seed` tanpa password lokal (`SEED_*_PASSWORD` dihapus).
7. **Penyelarasan RBAC Resmi (2 Peran):**
   - **Selesai:** Seluruh enum `UserRole`, guard keamanan, use case, dan UI hanya mengenal **SUPER_ADMIN** dan **ADMIN_LTMNU**. Role lama (`BENDAHARA`, `PENGURUS_MASJID`, `PengurusMasjidDashboard`, dan `src/shared-ui/layout/`) telah dibersihkan.

### C. Integrasi UI ↔ API & Kualitas Kode
8. **Penutupan Gap Integrasi UI ↔ API:**
   - **Selesai:** Halaman publik `/direktori` (`dashboard`, `directory`, `export`), panel Bursa Hibah Barang (`approve`, `handover`, validasi Zod + dialog konfirmasi), Trash/Restore di `/dashboard/contents` dan `/dashboard/publikasi`, akses dokumen privat `/api/files/[documentId]` dengan error handling `401`/`403`/`404`, konsolidasi Multi-Wallet `FinanceLedger` (saldo, transaksi, grafik Recharts, laporan mingguan JSON/CSV/HTML), serta `/dashboard/premium` (Inventaris Hibah, Booking Fasilitas, Kurban QR, Kalkulator ZISWAF).
   - **Keputusan Produk Autentikasi:** Pendaftaran akun, verifikasi email, lupa password, reset password, dan ganti password dipusatkan langsung pada **Takmir Digital** (`takmirdigital.ltmnukotatangerang.com`). Portal `ltmu-main` hanya menyediakan UI **Login SSO** (`/login`).
9. **Cakupan Penuh `src/shared-ui`:**
   - **Selesai:** `src/shared-ui` aktif diperiksa oleh `biome.json`, `tsconfig.json`, dan `vitest.config.ts`.

## 2. Catatan Operasional & Pengembangan Berikutnya
- **Penyelarasan Modul Domain Legacy:** Modul `cashbook` (`FinancialTransaction`) dan `finance` (`FinanceLedger`), serta `editorial` (`Post`) dan `publications` (`Article`) masih berjalan berdampingan untuk kompatibilitas data; dapat dikonsolidasikan secara bertahap pada rilis mayor berikutnya.
- **Konfigurasi Produksi:** Pastikan `DIRECT_URL`, `DATABASE_URL`, `JWT_SECRET`, `SESSION_SECRET`, dan kredensial R2/SMTP diisi di `.env` server produksi (nilai lokal dev tidak pernah boleh dipakai di produksi).
- **Info Non-Blocking Biome:** Terdapat 1 info `noUselessConstructor` pada `src/modules/content/domain/entities/ContentEntity.ts` (tidak memblokir lint maupun build).
- **Keamanan `/api/auth/dev-login`:** Terverifikasi menolak request dengan HTTP `403 Forbidden` saat `NODE_ENV === "production"` (teruji di `AuthBffController.spec.ts`).
