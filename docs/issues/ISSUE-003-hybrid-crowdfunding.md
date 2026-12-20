# ISSUE-003: Modul Hybrid Crowdfunding (Donasi Uang & Hibah Barang)

**Prioritas:** Critical | **Label:** `crowdfunding`, `hibah-barang`, `transaction`

## Deskripsi
Membangun sistem crowdfunding hybrid yang mendukung donasi uang dan bursa hibah barang antar-masjid/mushola (misal: Masjid A menghibahkan sajadah/karpet ke Mushola B) dengan pengurangan stok atomik dan verifikasi serah terima.

## Checklist Teknis
- [x] Definisikan model Prisma `Campaign`, `CampaignItem`, `GoodsClaim`, dan `Donation`.
- [x] Implementasi `src/modules/crowdfunding/` dengan UseCase: `CreateCampaignUseCase`, `SubmitGoodsClaimUseCase`, `ApproveGoodsClaimUseCase`, `ConfirmHandoverUseCase`.
- [x] Terapkan `PrismaTransaction.ts` + `OptimisticLockError.ts` saat persetujuan klaim agar stok `qtyAvailable` tidak pernah minus.
- [x] Integrasi webhook Payment Gateway untuk donasi uang dengan validasi signature HMAC.
- [x] Bangun UI katalog hibah barang & form klaim di `src/sections/crowdfunding/`.

## Acceptance Criteria & TDD (`*.spec.ts`)
- [x] `ApproveGoodsClaimUseCase.spec.ts` menguji skenario sukses, stok tidak cukup, dan *concurrent claim* (`OptimisticLockError`).
- [x] Pengurus Masjid A dapat menyetujui klaim 5 roll sajadah dari Mushola B, stok otomatis berubah dari 15 ke 10.
- [x] Bukti serah terima tersimpan sebagai dokumen privat dan mengubah status menjadi `HANDED_OVER`.
