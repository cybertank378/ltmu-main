# ISSUE-006: Multi-Tenant Wildcard Subdomain & Modul Keuangan Premium Masjid

**Prioritas:** Critical | **Label:** `premium`, `multi-tenant`, `finance`, `subdomain`

## Deskripsi
Membangun infrastruktur Multi-Tenant Wildcard Subdomain (`[slug-masjid].ltmnukotatangerang.com`) dan modul inti **Manajemen Keuangan Premium Masjid/Mushola** pada layanan Takmir Digital, dengan isolasi data ketat per `masjidId` dan integrasi SSO cookie `.ltmnukotatangerang.com`.

## Checklist Teknis
- [x] Konfigurasi Wildcard DNS (`*.ltmnukotatangerang.com`), Wildcard SSL (TLS 1.3), dan Nginx Reverse Proxy routing untuk subdomain tenant.
- [x] Implementasi Tenant Resolver Middleware: ekstraksi `subdomainSlug`, blokir reserved words (`www`, `api`, `admin`, `takmirdigital`), validasi status `TenantSubscription` (`is_premium` & `expiredAt`).
- [x] Implementasi Hexagonal Module `src/modules/finance/` (`RecordTransactionUseCase`, `GetWalletBalanceUseCase`, `GenerateWeeklyReportUseCase`).
- [x] Dukungan Multi-Kas terpisah (`OPERASIONAL`, `PEMBANGUNAN`, `YATIM`, `SOSIAL`) lengkap dengan upload bukti nota privat.
- [x] Fitur ekspor Laporan Transparansi Kas Mingguan/Bulanan (PDF siap cetak untuk mading Jumat & Excel/CSV UTF-8 BOM).
- [x] Integrasi QRIS Dinamis masjid dengan verifikasi webhook HMAC-SHA256 otomatis ke buku kas.
- [x] Dukungan Custom Domain (Tier Pro / Masjid Jami).

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] `TenantResolver.spec.ts` lulus (AAA): menolak subdomain tidak terdaftar/expired dengan halaman informatif, dan menolak Host Header Injection.
- [x] `RecordTransactionUseCase.spec.ts` memastikan setiap mutasi kas mencatat `AuditLog` dan menolak akses silang antar-masjid (`403 Forbidden`).
- [x] Pengurus Masjid A yang sudah login di `ltmnukotatangerang.com` otomatis masuk ke dashboard keuangan `masjid-a.ltmnukotatangerang.com` tanpa login ulang.
