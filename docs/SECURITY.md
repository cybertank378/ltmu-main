# Security Architecture & Compliance (ISO/IEC 27001:2022 & OWASP)

Dokumen ini menetapkan kontrol keamanan wajib untuk melindungi data autentikasi SSO, integritas transaksi crowdfunding, isolasi tenant subdomain premium, dan privasi dokumen masjid.

## 1. Pemetaan Kontrol ISO/IEC 27001:2022 (Annex A)

| Kode Kontrol | Nama Kontrol | Implementasi Teknis di Proyek |
| :--- | :--- | :--- |
| **A.5.15** | Access Control | Enforcement RBAC & ABAC terpusat di `src/security/policyEngine.ts`, `rbacConfig.ts`, dan `Permissions.ts` (`SuperAdmin`, `AdminLtmnu`, `PengurusMasjid`, `BendaharaMasjid`, `Public`). |
| **A.5.17** | Authentication Information | Portal utama **tidak pernah menyimpan password user**. Kredensial diteruskan langsung via HTTPS server-to-server ke Takmir Digital; token disimpan di `HttpOnly; Secure; SameSite=Lax` cookie. |
| **A.8.2** | Privileged Access Rights | Pemisahan hak akses *scope* per masjid (`src/security/scopeGuard.ts`) sehingga Pengurus Masjid A tidak dapat mengakses kas keuangan atau menyetujui hibah milik Masjid B (anti-IDOR lintas tenant). |
| **A.8.15** | Logging | Pencatatan audit *immutable* melalui `src/security/auditLogger.ts` untuk setiap aksi sensitif (Login, Mutasi Kas Keuangan, Approval Hibah, Pencairan Dana, Akses File Privat, Export CSV) lengkap dengan `actorUserId`, `masjidId`, `ipAddress`, dan `timestamp`. |
| **A.8.24** | Use of Cryptography | Enkripsi in-transit wajib TLS 1.3 (Wildcard SSL `*.ltmnukotatangerang.com`). Verifikasi HMAC-SHA256 untuk seluruh webhook Payment Gateway, QRIS Dinamis, dan tanda tangan QR Code Kupon Kurban. |
| **A.8.25 & A.8.28** | Secure Development & Coding | Validasi input ketat dengan Zod (`infrastructure/validators/`), larangan `any`, *Field-level filtering* via `src/security/fieldGuard.ts` untuk mencegah *Mass Assignment*. |

## 2. Mitigasi OWASP Top 10 & ASVS

| Risiko OWASP | Strategi Mitigasi | Lokasi Implementasi |
| :--- | :--- | :--- |
| **A01: Broken Access Control** | Validasi otorisasi wajib di setiap UseCase (`validateAuthorization.ts`), isolasi `masjidId` di layer repository tenant, dan private file streaming dengan pengecekan kepemilikan. | `src/app/api/files/[documentId]/route.ts`, `src/security/scopeGuard.ts` |
| **A02: Cryptographic Failures** | Cookie SSO wajib `HttpOnly`, `Secure`, `Domain=.ltmnukotatangerang.com`. Rahasia env divalidasi ketat saat startup. | `src/core/env.ts`, `src/app/api/auth/login/route.ts` |
| **A03: Injection** | Parameterized query penuh via Prisma 7 ORM. Sanitasi konten HTML/Rich-Text CMS dan validasi ketat `subdomainSlug` (regex alfanumerik + strip, blokir reserved words) untuk mencegah Host Header Injection. | `src/modules/*/infrastructure/repo/`, `src/proxy.ts` |
| **A04: Insecure Design** | Pencegahan *race condition* stok hibah barang dan klaim ganda kupon QR kurban menggunakan *Optimistic Locking* (`OptimisticLockError.ts`) & database transaction. | `src/libs/PrismaTransaction.ts` |
| **A05: Security Misconfiguration** | Strict CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, dan penghapusan header `X-Powered-By` di `next.config.ts`. | `src/proxy.ts`, `next.config.ts` |
| **A07: Auth Failures** | Rate limiting pada endpoint `/api/auth/login` dan `/api/auth/forgot-password`; rotasi refresh token via `/api/auth/refresh-token`. | `src/app/api/auth/*`, `src/shared/lib/api/apiRefresh.ts` |
| **A08: Software & Data Integrity** | Perlindungan CSRF pada seluruh mutasi (`POST/PATCH/DELETE`) via Double-Submit / Origin Check (`src/shared/lib/api/apiCsrf.ts`). | `src/shared/lib/api/apiCsrf.ts` |
| **A09: Logging & Monitoring** | Structured JSON logging di `src/libs/serverLog.ts` dengan redaksi otomatis field sensitif (`password`, `token`, `cookie`, nomor WA). | `src/libs/serverLog.ts`, `src/security/auditLogger.ts` |
