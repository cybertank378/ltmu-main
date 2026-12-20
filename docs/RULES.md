# Engineering Standards, Security & Workflow Rules (`RULES.md`)

## 1. Standar Kode TypeScript & Biome
- **Zero `any`:** Dilarang menggunakan `any`. Gunakan `unknown` + validasi Zod atau type guard.
- **No Barrel Exports:** Dilarang membuat `index.ts` khusus re-export. Impor langsung dari file sumber agar tree-shaking dan Turbopack tetap cepat.
- **No Static-Only Classes:** Gunakan fungsi modul atau Dependency Injection melalui `_factory.ts` / `src/core/di/container.ts`.
- **Biome Check Wajib Lulus:** Jalankan `npm run lint` (`biome check`) dan `npm run format` sebelum setiap commit.

## 2. Standar Arsitektur Next.js 16 & React 19
- **Batas Layer Hexagonal:** `domain/` tidak boleh mengimpor `next/*` atau Prisma Client.
- **React Compiler Aktif:** Hindari penggunaan `useMemo` / `useCallback` manual kecuali untuk stabilitas referensi library pihak ketiga.
- **Cache & Revalidasi:** Setiap mutasi data publik wajib memanggil revalidasi tag yang sesuai dari `src/core/constants/cache-tags.ts`.
- **Validasi Boundary:** Semua input dari `NextRequest`, `FormData`, maupun Server Actions wajib divalidasi dengan skema Zod.

## 3. Aturan Keamanan (ISO/IEC 27001:2022 & OWASP)
- **A.5.15 & A.8.2 (Access Control & Scope):** Semua endpoint terproteksi dan Server Actions wajib memeriksa sesi dan izin melalui `src/security/policyEngine.ts`, `scopeGuard.ts`, dan `adminSession.ts`. Peran RBAC yang berlaku resmi hanya **SUPERADMIN** dan **ADMIN LTMNU**.
- **A.5.17 (Auth Info):** Jangan pernah menyimpan password user SSO Takmir Digital di database portal. Cookie sesi wajib `HttpOnly; Secure; SameSite=Lax`.
- **Proteksi Webhook:** Webhook pembayaran dan QRIS wajib diverifikasi tanda tangan HMAC sebelum memodifikasi status transaksi.
- **Proteksi File Privat:** Dokumen dengan `DocumentAccessPolicy` privat hanya boleh disajikan melalui `/api/files/[documentId]` yang dijaga `privateFileGuard.ts`.
- **Anti-Hardcoded Secrets:** Dilarang meng-commit `.env`, API key, atau password produksi ke Git. Endpoint `/api/auth/dev-login` wajib nonaktif di `production`.

## 4. Standar Testing (Vitest)
- Setiap Use Case baru, policy otorisasi, dan utilitas keamanan wajib disertai unit test (`*.spec.ts` atau `tests/unit/**/*.test.ts`).
- Jalankan `npm run test` dan pastikan seluruh suite lulus sebelum membuat Pull Request.

## 5. Konvensi Git & Branching
- Gunakan format **Conventional Commits**: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `ci:`.
- Branch `main` hanya menerima kode yang telah lulus lint, build, dan unit test.
