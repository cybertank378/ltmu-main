# ISSUE-004: Security Hardening (ISO/IEC 27001:2022 & OWASP)

**Prioritas:** Critical | **Label:** `security`, `iso-27001`, `owasp`, `rbac`

## Deskripsi
Mengimplementasikan seluruh kontrol keamanan pada `src/security/` dan `src/proxy.ts` sesuai matriks kepatuhan `docs/SECURITY.md`.

## Checklist Teknis
- [x] Implementasi `policyEngine.ts`, `rbacConfig.ts`, `scopeGuard.ts`, dan `fieldGuard.ts`.
- [x] Implementasi `auditLogger.ts` untuk mencatat seluruh aktivitas kritis ke tabel `AuditLog` + `serverLog.ts` dengan redaksi token/password.
- [x] Implementasi `src/app/api/files/[documentId]/route.ts` untuk streaming file privat dengan pengecekan RBAC & kepemilikan.
- [x] Konfigurasi CSP, HSTS, X-Frame-Options, dan proteksi CSRF (`src/shared/lib/api/apiCsrf.ts`).
- [x] Terapkan rate limiting pada endpoint `/api/auth/*`.

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] `policyEngine.spec.ts` dan `scopeGuard.spec.ts` membuktikan Pengurus Masjid A mendapat `403 Forbidden` saat mencoba mengubah data Masjid B.
- [x] Akses langsung ke file bukti serah terima tanpa sesi/izin mengembalikan `401/403`.
- [x] Tidak ada kebocoran token atau password di output log server.
