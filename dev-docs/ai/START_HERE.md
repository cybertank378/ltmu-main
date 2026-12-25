# START_HERE — Portal PC LTMNU Kota Tangerang (`ltmu-main`)

> **Panduan Orientasi Cepat untuk AI Agent & Developer**
> Mengikuti struktur `dev-docs-ai-templates` dari `frandika06/docs-ai`.

## 1. Identitas Proyek
- **Nama Proyek:** Portal PC LTMNU Kota Tangerang (`ltmnu-portal-app`)
- **Repositori:** `cybertank378/ltmu-main`
- **Domain Produksi:** `https://www.ltmnukotatangerang.com` (apex redirect 301 ke `www`)
- **Arsitektur:** Hexagonal Architecture (Ports & Adapters) di Next.js 16 App Router
- **Stack Utama:** Next.js 16, React 19, TypeScript, Tailwind CSS 4.3.3, Prisma 7 (`@prisma/adapter-pg`), PostgreSQL 16 + PgBouncer, Biome 2.4.2, Vitest

## 2. Urutan Baca Wajib Sebelum Mulai Bekerja
1. `PROJECT_CONTEXT.md` — Visi produk, arsitektur, dan peta 23 modul domain.
2. `PROJECT_CONFIG.md` — Konfigurasi environment, Docker/Traefik, port, dan jaringan.
3. `CURRENT_STATE.md` — Status aktual proyek pasca Tahap 1–8.
4. `CODING_RULES.md` — Aturan TypeScript, Biome, batas layer Hexagonal, dan Git workflow.
5. `STANDING_RULES.md` — Aturan keamanan ISO/IEC 27001:2022 & OWASP yang tidak boleh dilanggar.
6. `TASKS.md` — Daftar pekerjaan tersisa sebelum Go-Live & backlog rilis mayor.
7. `TECHNICAL_DEBT.md` — Daftar tumpang-tindih modul legacy & utang teknis.

## 3. Aturan Kritis (Ringkas)
- **RBAC Resmi hanya 2 peran:** `SUPER_ADMIN` dan `ADMIN_LTMNU`. Jangan tambahkan kembali `BENDAHARA` atau `PENGURUS_MASJID`.
- **SSO Terpusat:** Siklus akun (register, verify-email, forgot-password, reset-password, change-password) dipusatkan di **Takmir Digital** (`takmirdigital.ltmnukotatangerang.com`). Portal ini hanya menyediakan UI `/login`.
- **Zero `any` & No Barrel Exports:** Dilarang menggunakan `any` dan dilarang membuat `index.ts` khusus re-export.
- **CSP Tunggal:** Dikelola oleh `src/proxy.ts` dengan nonce dinamis. Jangan tambahkan CSP statis di `next.config.ts`.
