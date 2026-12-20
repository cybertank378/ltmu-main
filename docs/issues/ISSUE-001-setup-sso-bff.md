# ISSUE-001: Project Setup, Core Hexagonal & BFF SSO Proxy

**Prioritas:** Critical | **Label:** `architecture`, `auth`, `sso`, `setup`

## Deskripsi
Menginisialisasi proyek Next.js 16.5.1 + Prisma 7 + Biome.js + Vitest, membangun fondasi `src/core/`, serta mengimplementasikan BFF Auth Proxy ke `takmirdigital.ltmnukotatangerang.com` menggunakan shared cookie `.ltmnukotatangerang.com` tanpa mengubah API Takmir Digital.

## Checklist Teknis
- [x] Inisialisasi proyek dengan CLI `create-next-app@16` (`--ts --app --src-dir --tailwind --biome --react-compiler --cache-components`).
- [x] Konfigurasi `prisma.config.ts` (Prisma 7), `vitest.config.ts`, dan `src/core/env.ts`.
- [x] Implementasi `src/core/base/*` (`Result`, `BaseEntity`, `BaseUseCase`, `BaseController`, `PaginationDTO`).
- [x] Implementasi `src/app/api/auth/*` (`login`, `logout`, `register`, `refresh-token`, `verify-email`, `forgot-password`, `reset-password`).
- [x] Set cookie SSO dengan atribut `Domain=.ltmnukotatangerang.com; HttpOnly; Secure; SameSite=Lax`.
- [x] Implementasi `src/proxy.ts` untuk proteksi route `(protected)/dashboard/*`.

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] `AuthProxyService.spec.ts` lulus (AAA): meneruskan payload login ke Takmir Digital dan memetakan error 401/422 secara akurat.
- [x] Login di `ltmnukotatangerang.com` otomatis membuat sesi terbaca di `takmirdigital.ltmnukotatangerang.com` dan `*.ltmnukotatangerang.com`.
- [x] `npx biome check .` dan `npm run test` lulus tanpa warning.
