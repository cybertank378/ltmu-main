# Architecture Decision Records (`DECISIONS.md`)

## ADR-001: Hexagonal Architecture (Ports & Adapters) pada Next.js App Router
- **Status:** Accepted
- **Konteks:** Aplikasi menggabungkan CMS publik, SSO proxy, crowdfunding, keuangan, dan multi-tenant premium dalam satu codebase besar.
- **Keputusan:** Memisahkan kode per domain di `src/modules/<domain>/{domain,application,infrastructure,presentation}` dengan `BaseUseCase`, `BaseController`, dan pola `Result<T>`.
- **Konsekuensi:** Unit testing logika bisnis sangat cepat (59 test suites berjalan di Node tanpa perlu boot Next.js), namun membutuhkan disiplin agar tidak terjadi duplikasi modul antar fase pengembangan.

## ADR-002: SSO Consumer via BFF Proxy (Zero Modification pada Takmir Digital)
- **Status:** Accepted
- **Konteks:** Sistem `takmirdigital.ltmnukotatangerang.com` sudah berjalan di produksi dan tidak boleh dimodifikasi kode API-nya.
- **Keputusan:** Seluruh endpoint `/api/auth/*` bertindak sebagai Backend-for-Frontend (BFF) proxy yang meneruskan request ke Takmir Digital dan menetapkan cookie `HttpOnly` pada domain `.ltmnukotatangerang.com`.
- **Konsekuensi:** Sesi login otomatis berlaku lintas subdomain tanpa mengubah layanan upstream.

## ADR-003: Multi-Tenant Wildcard Subdomain via `src/proxy.ts`
- **Status:** Accepted
- **Konteks:** Setiap masjid premium memerlukan alamat khusus `[slug-masjid].ltmnukotatangerang.com`.
- **Keputusan:** Menggunakan `src/proxy.ts` (konvensi Next.js 16) bersama `TenantResolver` untuk memvalidasi subdomain dan meneruskan konteks tenant, serta mengarahkan tenant nonaktif ke `/tenant-unavailable`.
- **Konsekuensi:** Traefik reverse proxy pada `saas-network` wajib meneruskan header `Host` dan `X-Forwarded-Host` secara akurat, serta router `takmir` (`takmirdigital.ltmnukotatangerang.com`) memiliki prioritas lebih tinggi daripada aturan wildcard `*.ltmnukotatangerang.com`.

## ADR-004: Prisma 7 dengan Driver Adapter `@prisma/adapter-pg`
- **Status:** Accepted
- **Konteks:** Membutuhkan performa koneksi PostgreSQL yang stabil pada runtime Next.js 16 standalone.
- **Keputusan:** Menggunakan `@prisma/adapter-pg` + `pg.Pool` dengan output client terisolasi di `src/generated/prisma/`.
- **Konsekuensi:** `src/generated/prisma` perlu di-ignore dari linter (`biome.json`) dan di-regenerate di setiap build pipeline.

## ADR-005: Biome.js sebagai Pengganti ESLint + Prettier
- **Status:** Accepted
- **Konteks:** Menjaga kecepatan linting dan konsistensi format pada repositori dengan ratusan file TypeScript.
- **Keputusan:** Menggunakan `@biomejs/biome` 2.4.2 dengan domain rule `next` dan `react` serta auto-organize imports.
- **Konsekuensi:** Satu tool tunggal untuk format & lint dengan eksekusi sub-detik.

## ADR-006: Penyimpanan Media Hibrida (Cloudflare R2 / S3 / Local + Sharp WebP)
- **Status:** Accepted
- **Konteks:** Aset gambar portal perlu ringan dan mendukung migrasi mulus antara server lokal dan Cloudflare R2.
- **Keputusan:** Menggunakan abstraksi `FileStorageInterface` dengan factory `createFileStorageService.ts` dan konversi WebP via `sharp`.
- **Konsekuensi:** Memudahkan transisi dari `local` saat dev ke `r2` di produksi hanya melalui `STORAGE_DRIVER`.

## ADR-007: Deployment Docker + Traefik (Penghapusan `nginx/` & `infra/`)
- **Status:** Accepted
- **Konteks:** Seluruh layanan ekosistem LTMNU (termasuk `takmir-digital-app`) dijalankan dalam container Docker di belakang reverse proxy Traefik terpusat pada jaringan eksternal `saas-network` dan `saas-db-network`.
- **Keputusan:** Menghapus direktori `nginx/` dan `infra/` dari repositori `ltmu-main`, serta mengelola seluruh routing HTTP/HTTPS dan wildcard subdomain melalui Docker labels Traefik.
- **Konsekuensi:** Konfigurasi reverse proxy tidak lagi tersebar di file `.conf` server; komunikasi server-to-server BFF SSO ke `takmir-digital` dapat berjalan langsung melalui jaringan internal `saas-network`.
