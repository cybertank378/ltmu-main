# STANDING_RULES — Aturan Keamanan Wajib (ISO/IEC 27001:2022 & OWASP)

1. **A.5.15 & A.8.2 (Access Control & Scope):** Semua endpoint terproteksi dan Server Actions wajib memeriksa sesi melalui `src/security/policyEngine.ts`, `scopeGuard.ts`, dan `adminSession.ts`. Peran RBAC resmi hanya `SUPER_ADMIN` dan `ADMIN_LTMNU`.
2. **A.5.17 (Auth Info):** Dilarang menyimpan password user SSO Takmir Digital di database portal. Cookie sesi wajib `HttpOnly; Secure; SameSite=Lax`.
3. **Proteksi Webhook:** Webhook pembayaran dan QRIS wajib diverifikasi tanda tangan HMAC sebelum mengubah status transaksi.
4. **Proteksi File Privat:** Dokumen privat hanya boleh diakses melalui `/api/files/[documentId]` dengan `privateFileGuard.ts`.
5. **Anti-Hardcoded Secrets:** Dilarang meng-commit `.env`, API key, atau password produksi ke Git.
6. **Blokir Dev Login:** Endpoint `/api/auth/dev-login` wajib menolak request dengan HTTP `403 Forbidden` saat `NODE_ENV === "production"`.
7. **Single Source of Truth CSP:** Header `Content-Security-Policy` dikelola tunggal di `src/proxy.ts` menggunakan nonce dinamis.
