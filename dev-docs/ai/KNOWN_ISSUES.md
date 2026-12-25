# KNOWN_ISSUES — Catatan Masalah & Mitigasi

Saat ini tidak ada bug kritis/blocker terbuka pada kode aplikasi (0 gap integrasi UI <-> API).

| ID | Area | Deskripsi | Status / Mitigasi |
| :--- | :--- | :--- | :--- |
| KI-001 | Dokumentasi | `docs/DATABASE.md` diaudit silang terhadap `prisma/schema.prisma` dan `prisma/migrations/`. | **Resolved** — 39/39 model, 31/31 enum, 6/6 migrasi sinkron. |
| KI-002 | Linter | Info `noUselessConstructor` pada `ContentEntity.ts` dan error CRLF pada `backups/`. | **Resolved** — `0 error, 0 info` pada `ContentEntity.ts`, `!backups` ditambahkan ke `biome.json`. |
| KI-003 | Operasional | Verifikasi runtime produksi di server Dokploy VPS (`.env` riil, `dokploy-network` & `saas-db-network`, redirect 301 apex → www, dan `/api/health` HTTP 200). | Open — wajib diselesaikan langsung di VPS saat deploy. |
