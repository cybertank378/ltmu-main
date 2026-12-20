# API & Server Actions Reference (`API.md`)

Aplikasi menyediakan **40 REST API Route Handlers** di `src/app/api/` dan **7 modul Server Actions** untuk interaksi dashboard dan formulir publik.

## 1. Konvensi Umum REST API
- **Base Path:** `/api`
- **Format Respons:** JSON terstandar melalui `BaseController` (`src/core/base/BaseController.ts`).
- **Autentikasi:** Cookie `HttpOnly` (`takmir_session` / `AUTH_COOKIE_NAME`) dengan verifikasi JWT lokal (`JoseTokenService`) dan/atau sinkronisasi SSO Takmir Digital.
- **Validasi:** Skema Zod pada layer `infrastructure/validators/`.

## 2. Daftar 40 REST API Endpoints

### A. Autentikasi & SSO BFF Proxy (`/api/auth/*`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Login pengguna & set cookie SSO lintas subdomain |
| `POST` | `/api/auth/logout` | Hapus sesi & cookie SSO |
| `GET` | `/api/auth/me` | Ambil profil sesi aktif pengguna |
| `POST` | `/api/auth/refresh-token` | Perbarui access token menggunakan refresh cookie |
| `POST` | `/api/auth/register` | Proxy registrasi akun baru ke Takmir Digital |
| `POST` | `/api/auth/verify-email` | Proxy verifikasi email ke Takmir Digital |
| `POST` | `/api/auth/forgot-password` | Proxy permintaan reset kata sandi |
| `POST` | `/api/auth/reset-password` | Proxy eksekusi reset kata sandi |
| `POST` | `/api/auth/change-password` | Proxy ubah kata sandi pengguna terautentikasi |
| `POST` | `/api/auth/dev-login` | Login cepat khusus development (**Wajib diblokir di production**) |

### B. CMS, Konten, Publikasi, Media & Draft Mode
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET`, `POST` | `/api/cms/pages` | Ambil & upsert halaman CMS multi-bahasa |
| `GET`, `POST` | `/api/cms/media` | Daftar & unggah aset ke Media Library |
| `PATCH` | `/api/cms/media/[id]` | Perbarui metadata (alt text, caption) media |
| `POST` | `/api/upload` | Unggah gambar/file umum (WebP + R2/Local) |
| `GET`, `POST` | `/api/contents` | Paginasi & buat entitas konten |
| `GET`, `PATCH`, `DELETE` | `/api/contents/[id]` | Detail, update, dan soft-delete konten |
| `POST` | `/api/contents/[id]/restore` | Pulihkan konten yang di-soft-delete |
| `GET`, `POST` | `/api/publications` | Daftar & buat artikel publikasi |
| `DELETE` | `/api/publications/[id]` | Soft-delete publikasi |
| `POST` | `/api/publications/[id]/restore` | Pulihkan publikasi yang terhapus |
| `GET` | `/api/draft/enable` | Aktifkan Next.js Draft Mode untuk pratinjau |
| `GET` | `/api/draft/disable` | Nonaktifkan Next.js Draft Mode |

### C. Hybrid Crowdfunding (`/api/crowdfunding/*`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET`, `POST` | `/api/crowdfunding/campaigns` | Daftar & buat kampanye crowdfunding (uang/hibah) |
| `POST` | `/api/crowdfunding/claims` | Ajukan klaim hibah barang antar-masjid |
| `POST` | `/api/crowdfunding/claims/[id]/approve` | Setujui klaim hibah (SUPERADMIN / ADMIN LTMNU) |
| `POST` | `/api/crowdfunding/claims/[id]/handover` | Konfirmasi serah terima barang hibah |
| `POST` | `/api/crowdfunding/webhooks/payment` | Webhook pembayaran donasi (verifikasi HMAC) |

### D. Keuangan Multi-Wallet (`/api/finance/*`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/finance/balances` | Saldo teragregasi per `WalletType` |
| `POST` | `/api/finance/transactions` | Catat transaksi buku besar (`FinanceLedger`) |
| `GET` | `/api/finance/reports/weekly` | Laporan keuangan mingguan per tenant |
| `POST` | `/api/finance/webhooks/qris` | Webhook penerimaan donasi QRIS |

### E. Ekosistem Premium Masjid (`/api/premium/*`)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/premium/assets/[id]/publish-hibah` | Publikasikan aset inventaris masjid ke Bursa Hibah |
| `POST` | `/api/premium/bookings` | Buat reservasi fasilitas masjid |
| `POST` | `/api/premium/qurban/redeem` | Tukar kupon QR daging kurban |
| `GET` | `/api/premium/tv-summary` | Ringkasan data real-time untuk Layar TV Masjid (`/tv`) |

### F. Publik, Dokumen Privat & Sistem
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/public/dashboard` | Statistik agregat portal publik |
| `GET` | `/api/public/directory` | Pencarian & filter direktori masjid |
| `GET` | `/api/public/export` | Ekspor direktori/publikasi ke CSV UTF-8 BOM |
| `GET` | `/api/files/[documentId]` | Akses dokumen privat terproteksi `privateFileGuard` |
| `GET` | `/api/health` | Endpoint healthcheck untuk Docker & monitoring |

## 3. Daftar 7 Modul Server Actions (`"use server"`)
1. **`AuthActions.ts`:** `loginAction`, `logoutAction`
2. **`CashbookActions.ts`:** `recordTransactionAction`, `deleteTransactionAction`
3. **`CmsCoreActions.ts`:** `upsertHeroSlideAction`, `deleteHeroSlideAction`, `updateOrganizationProfileAction`, `upsertBoardMemberAction`, `deleteBoardMemberAction`, `upsertOrganizationTimelineAction`, `deleteOrganizationTimelineAction`, `updateSiteSettingAction`, `rollbackAuditAction`, `manualRevalidateAction`
4. **`ContactActions.ts`:** `submitContactAction`, `updateContactStatusAction`
5. **`DonationActions.ts`:** `submitDonationAction`, `saveCampaignAction`, `verifyDonationAction`, `rejectDonationAction`
6. **`EditorialActions.ts`:** `savePostAction`, `deletePostAction`, `saveGalleryItemAction`, `deleteGalleryItemAction`
7. **`ProgramActions.ts`:** `upsertPriorityProgramAction`, `deletePriorityProgramAction`, `upsertActivityScheduleAction`, `deleteActivityScheduleAction`
