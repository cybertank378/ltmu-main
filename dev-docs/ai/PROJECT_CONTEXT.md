# PROJECT_CONTEXT — Portal PC LTMNU Kota Tangerang

## 1. Latar Belakang & Visi
Portal digital terpusat PC LTMNU Kota Tangerang yang menggabungkan:
- Profil organisasi & CMS multi-bahasa (`id` / `en`)
- Direktori masjid & mushola di **13 kecamatan dan 104 kelurahan** Kota Tangerang (ekspor CSV UTF-8 BOM)
- Hybrid Crowdfunding (**donasi uang** & **bursa hibah barang** antar-masjid)
- Transparansi keuangan & buku kas multi-dompet (`OPERASIONAL`, `PEMBANGUNAN`, `YATIM`, `SOSIAL`)
- Ekosistem multi-tenant berbasis wildcard subdomain (`[slug-masjid].ltmnukotatangerang.com`) untuk takmir masjid premium

## 2. Target Pengguna & RBAC (2 Peran Resmi)
| Peran | Deskripsi | Ruang Lingkup |
| :--- | :--- | :--- |
| `SUPER_ADMIN` | Pengurus inti / administrator tertinggi PC LTMNU | Akses penuh lintas seluruh modul, settings, audit log & rollback |
| `ADMIN_LTMNU` | Administrator operasional, konten & program | CMS, direktori, program/jadwal, kotak masuk, verifikasi donasi, moderasi klaim hibah, pencatatan kas |

## 3. Topologi Arsitektur (ADR-001 s/d ADR-007)
- **ADR-001:** Hexagonal Architecture per domain (`domain/`, `application/`, `infrastructure/`, `presentation/`) dengan `BaseUseCase`, `BaseController`, dan `Result<T>`.
- **ADR-002:** SSO Consumer via BFF Proxy (`/api/auth/*`) ke Takmir Digital (zero modification pada API upstream).
- **ADR-003:** Multi-Tenant Wildcard Subdomain via `src/proxy.ts` & `TenantResolver`.
- **ADR-004:** Prisma 7 dengan `@prisma/adapter-pg` + `pg.Pool` (output client di `src/generated/prisma/`).
- **ADR-005:** Biome.js 2.4.2 sebagai pengganti ESLint + Prettier.
- **ADR-006:** Penyimpanan media hibrida (Cloudflare R2 / S3 / Local + Sharp WebP).
- **ADR-007:** Deployment Docker + Traefik (direktori `nginx/` & `infra/` telah dihapus).

## 4. Ringkasan API & Server Actions
- **40 REST API Route Handlers** di `src/app/api/`:
  - 31 endpoint terintegrasi langsung ke UI / client hooks.
  - 4 endpoint server-to-server / webhook / infra (`/api/health`, `/api/crowdfunding/webhooks/payment`, `/api/finance/webhooks/qris`, `/api/auth/dev-login`).
  - 5 endpoint didelegasikan ke Takmir Digital (`/api/auth/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/change-password`).
- **7 Modul Server Actions:** `AuthActions`, `CashbookActions`, `CmsCoreActions`, `ContactActions`, `DonationActions`, `EditorialActions`, `ProgramActions`.
