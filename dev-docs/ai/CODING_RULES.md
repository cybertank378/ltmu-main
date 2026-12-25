# CODING_RULES — Standar Rekayasa & Workflow (`RULES.md`)

## 1. TypeScript & Biome
- **Zero `any`:** Gunakan `unknown` + validasi Zod atau type guard.
- **No Barrel Exports:** Dilarang membuat `index.ts` khusus re-export.
- **No Static-Only Classes:** Gunakan fungsi modul atau DI via `_factory.ts` / `src/core/di/container.ts`.
- **Biome Wajib Lulus:** Jalankan `npm run lint` dan `npm run format` sebelum commit.

## 2. Arsitektur Next.js 16 & React 19
- **Batas Layer Hexagonal:** Folder `domain/` tidak boleh mengimpor `next/*` atau Prisma Client.
- **React Compiler Aktif:** Hindari `useMemo` / `useCallback` manual yang tidak perlu.
- **Cache & Revalidasi:** Setiap mutasi data publik wajib memanggil revalidasi tag dari `src/core/constants/cache-tags.ts`.
- **Validasi Boundary:** Semua input dari `NextRequest`, `FormData`, dan Server Actions wajib divalidasi Zod.

## 3. Testing (Vitest)
- Setiap Use Case baru, policy otorisasi, dan utilitas keamanan wajib disertai unit test (`*.spec.ts` / `tests/unit/**/*.test.ts`).
- Pastikan `npm run test` lulus sebelum Pull Request.

## 4. Konvensi Git
- Gunakan **Conventional Commits**: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `ci:`.
- Branch `main` hanya menerima kode yang telah lulus lint, build, dan unit test.
