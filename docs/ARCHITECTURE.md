# System Architecture (`ARCHITECTURE.md`)

## 1. Gambaran Umum Arsitektur
Portal LTMNU Kota Tangerang mengadopsi **Hexagonal Architecture (Ports & Adapters)** yang diorganisasi secara modular per domain bisnis di dalam `src/modules/`.

```text
[Browser / Client / Subdomain Tenant]
               │
               ▼
       [Cloudflare Tunnel HA] (saas-cloudflared-1 & 2) ──▶ [Traefik :80] (saas-traefik)
               │
               ▼
         [src/proxy.ts] (Tenant Resolver, CSP Nonce, Security Headers, Auth Guard)
               │
       ┌───────┴───────────────────────────────────────┐
       ▼                                               ▼
[App Router Pages & Server Actions]           [REST API Route Handlers (/api/*)]
  - src/app/(public)/*                          - _factory.ts (DI Composition)
  - src/app/(protected)/dashboard/*             - Infrastructure Controllers
  - src/sections/* (Atomic UI)                          │
       │                                                │
       └───────────────────────┬────────────────────────┘
                               ▼
                 [Application Layer (UseCases & Services)]
                               │
                               ▼
                  [Domain Layer (Entities, DTOs, Policies, Ports)]
                               │
                               ▼
              [Infrastructure Layer (Prisma 7 Repos, R2/Local Storage,
               SMTP Mailer, Takmir SSO Adapter, Jose JWT, Argon2)]
                               │
       ┌───────────────────────┼───────────────────────┐
       ▼                       ▼                       ▼
 [PgBouncer → PG 16]  [Cloudflare R2 / S3]    [Takmir Digital SSO API]
 (saas-db-network)                             (saas-network: takmir-digital:4000)
```

## 2. Lapisan Hexagonal per Modul (`src/modules/<module>/`)
1. **`domain/`** — Entities, Value Objects, DTOs, Interfaces (Ports), Policies, Mappers, Builders. **Bebas dependensi framework** (tidak boleh mengimpor `next/*` atau Prisma).
2. **`application/`** — Use Cases (`extends BaseUseCase`) dan Application Services yang mengorkestrasi alur bisnis, transaksi database (`PrismaTransaction`), dan policy check.
3. **`infrastructure/`** — Implementasi konkret: Prisma Repositories, HTTP Controllers (`extends BaseController`), Zod Validators, Storage Adapters, Mailer Adapters, dan Upstream HTTP Adapters.
4. **`presentation/`** — Server Actions (`"use server"`) dan client hooks (`use*Api.ts`) yang menghubungkan UI dengan lapisan aplikasi.

## 3. Peta 23 Modul Domain (`src/modules/`)

| Kategori | Modul | Status & Catatan Arsitektur |
| :--- | :--- | :--- |
| **Core & Security** | `auth`, `audit`, `health`, `tenant`, `files` | Aktif. `auth` mengelola SSO BFF + lokal Argon2/JWT; `tenant` menangani resolusi wildcard subdomain. |
| **CMS & Editorial** | `cms`, `content`, `editorial`, `publications`, `hero`, `media`, `settings` | **Terdapat tumpang-tindih:** `cms`, `content`, `editorial`, dan `publications` melayani kebutuhan konten serupa (lihat `docs/MEMORY.md`). |
| **Organisasi & Publik** | `organization`, `program`, `contact` | Aktif dan terhubung penuh ke halaman publik & dashboard melalui Server Actions. |
| **Crowdfunding** | `crowdfunding`, `donation` | **Tumpang-tindih sebagian:** `crowdfunding` (REST API + hibah barang) dan `donation` (Server Actions + kampanye donasi uang). |
| **Keuangan** | `cashbook`, `finance` | **Tumpang-tindih:** `cashbook` digunakan oleh dashboard via Server Actions (`FinancialTransaction`), sedangkan `finance` digunakan oleh REST API multi-wallet (`FinanceLedger`). |
| **Ekosistem Premium** | `ziswaf`, `qurban`, `inventory`, `operations` | Sudah terintegrasi penuh di `/dashboard/premium` (4 tab: Inventaris Hibah, Booking Fasilitas, Kurban QR, Kalkulator ZISWAF) dan `/tv`. |

## 4. Multi-Tenant & Keamanan di `src/proxy.ts`
Next.js 16 menggunakan `src/proxy.ts` sebagai titik masuk request:
- **Tenant Resolution:** Mengekstrak subdomain dari `Host` / `X-Forwarded-Host` melalui `TenantResolver.ts` dan memvalidasi slug dengan `isValidTenantSubdomainSlug`. Jika tenant tidak valid/tidak aktif, diarahkan ke `/tenant-unavailable`.
- **Single-Source CSP:** Header `Content-Security-Policy` dikelola tunggal di `src/proxy.ts` (tidak lagi diduplikasi oleh CSP statis di `next.config.ts`).

## 5. Dependency Injection & Core Utilities (`src/core/` & `src/libs/`)
- `src/core/di/container.ts` dan file `_factory.ts` di masing-masing route API menyusun dependensi antar repository, storage, mailer, dan use case.
- `src/core/base/` menyediakan `BaseController`, `BaseEntity`, `BaseUseCase`, `PaginationDTO`, dan pola `Result<T>` untuk error handling fungsional tanpa throw berlebihan.
- `src/libs/publicCachedQueries.ts` menggunakan mekanisme caching Next.js 16 dengan tag dari `src/core/constants/cache-tags.ts`.
