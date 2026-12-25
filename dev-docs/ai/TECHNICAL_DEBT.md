# TECHNICAL_DEBT — Utang Teknis & Duplikasi Modul

## 1. Tumpang-Tindih Modul Domain (Belum Dikonsolidasikan)
Untuk menjaga kompatibilitas data, beberapa modul masih berjalan berdampingan dan direncanakan untuk dikonsolidasikan bertahap pada rilis mayor berikutnya:
1. **Keuangan:** `cashbook` (`FinancialTransaction` via Server Actions) vs `finance` (`FinanceLedger` multi-wallet via REST API).
2. **Konten & Publikasi:** `editorial` (`Post`), `publications` (`Article`), `cms`, dan `content`.
3. **Crowdfunding:** `crowdfunding` (REST API + hibah barang) vs `donation` (Server Actions + kampanye donasi uang).

## 2. Peringatan Linter Non-Blocking
- `noUselessConstructor` pada `src/modules/content/domain/entities/ContentEntity.ts` (info non-blocking di Biome).

## 3. Documentation Drift
Beberapa file dokumentasi lama (`PRD.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `DESIGN.md`) masih menyimpan catatan lama yang bertentangan dengan status aktual di `MEMORY.md`, `PHASES.md`, dan `API_UI_INTEGRATION_AUDIT.md`. Lihat `TASKS.md` bagian Prioritas Menengah.
