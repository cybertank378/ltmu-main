<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Project Agent Operating Rules (`ltmu-main`)

Dokumen ini mengikat semua AI Coding Agents yang bekerja pada repositori **Portal PC LTMNU Kota Tangerang (`ltmnukotatangerang.com`)**.

## 1. Sumber Kebenaran Wajib Baca
Sebelum mengubah kode, baca dokumen relevan berikut:
1. `docs/RULES.md` — Aturan TypeScript ketat, Biome, keamanan, dan konvensi commit.
2. `docs/ARCHITECTURE.md` — Batas layer Hexagonal (Domain/Application/Infrastructure/Presentation) dan multi-tenant `src/proxy.ts`.
3. `docs/DATABASE.md` — Skema Prisma 7 (38 model) dan aturan migrasi/seeding.
4. `docs/API_UI_INTEGRATION_AUDIT.md` — Daftar endpoint API, Server Actions, dan gap integrasi aktif.
5. `docs/MEMORY.md` — Utang teknis dan anomali konfigurasi yang sedang dalam perbaikan.

## 2. Batasan Arsitektur (Hard Constraints)
- **Hexagonal Isolation:** Folder `src/modules/<mod>/domain/` DILARANG mengimpor `next/*`, `@prisma/client`, atau `src/generated/prisma`.
- **No Barrel Exports:** DILARANG membuat file `index.ts` hanya untuk re-export. Selalu impor langsung dari file sumber (`@/modules/...`).
- **Zero `any`:** DILARANG menggunakan tipe `any`. Gunakan `unknown` + Zod atau type guard eksplisit.
- **React Compiler Active:** `next.config.ts` mengaktifkan `reactCompiler: true`. Jangan menambahkan `useMemo`/`useCallback` manual kecuali diperlukan untuk referential equality library pihak ketiga.
- **Next.js 16 Proxy:** Middleware berada di `src/proxy.ts` (bukan `src/middleware.ts`). Pertahankan injeksi header tenant (`x-tenant-slug`) dan CSP nonce.
- **Env Single Source of Truth:** Gunakan `src/core/config/env.ts` untuk kode baru dan selesaikan konsolidasi dengan `src/core/env.ts` sesuai catatan di `docs/MEMORY.md`.

## 3. Verifikasi Wajib Sebelum Selesai
1. Jalankan `npm run lint` (`biome check`) dan pastikan 0 error.
2. Jalankan `npm run test` (`vitest run`) dan pastikan seluruh 59+ test suite lulus.
3. Jika mengubah `prisma/schema.prisma`, jalankan `npx prisma generate` dan buat migrasi terukur.
4. Jika menambah endpoint API baru, wajib lengkapi dengan validasi Zod, guard RBAC/ABAC (`src/security/`), dan dokumentasikan di `docs/API.md`.
