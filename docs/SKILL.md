# Engineering Standards & Coding Guidelines (`SKILL.md`)

Dokumen ini menjadi panduan wajib bagi seluruh developer maupun AI coding agent (`AGENTS.md` / `CLAUDE.md`) yang berkontribusi pada repositori ini.

## 1. Aturan Strict TypeScript 7 & Biome.js
* **Zero `any`:** Penggunaan tipe `any` dilarang keras. Gunakan `unknown` + *type guard* atau validasi Zod.
* **No Barrel Exports:** Dilarang membuat file `index.ts` hanya untuk me-re-export modul. Impor langsung dari file sumber (`@/modules/campaign/domain/entities/CampaignEntity`) demi kecepatan Turbopack dan *tree-shaking*.
* **No Static-Only Classes:** Gunakan fungsi modul atau *dependency injection* melalui `_factory.ts`.
* **Formatting:** Wajib lulus `npx biome check .` sebelum commit.

## 2. Aturan Next.js 16.5.1 & React Latest
* **React Compiler Active:** Jangan menambahkan `useMemo` atau `useCallback` secara manual kecuali untuk kasus *referential equality* ekstrem pada *third-party library* (misal Leaflet di `src/libs/leaflet.ts`).
* **No Deprecated React APIs:**
  * Dilarang menggunakan `React.forwardRef` (terima `ref` langsung sebagai prop di React 19+).
  * Dilarang menggunakan `defaultProps` pada function component (gunakan ES6 default parameters).
  * Dilarang menggunakan `useFormState` (gunakan `useActionState`).
* **Cache Components:** Gunakan direktif `'use cache'` secara eksplisit untuk data publik (seperti Direktori Masjid dan Artikel Terbit) dan lakukan invalidasi dengan `cacheTag` / `revalidateTag`.
* **Hydration Safety:** Komponen yang bergantung pada browser API (`localStorage`, `window.innerWidth`) wajib dipisahkan dan dirender secara aman tanpa mengubah struktur DOM awal dari SSR.

## 3. Aturan Prisma 7
* Konfigurasi koneksi wajib melalui `prisma.config.ts` dan driver adapter (`@prisma/adapter-pg` / `@prisma/adapter-mariadb`) di `src/libs/prisma.ts`.
* Seluruh mutasi multi-tabel (seperti persetujuan klaim hibah barang + pengurangan stok + penulisan audit log, atau pencatatan reservasi + entri kas keuangan) wajib dibungkus dalam `PrismaTransaction.ts`.

## 4. Standar TDD & Unit Testing (Vitest — Pola AAA)
* Penamaan file test wajib **`<NamaFile>.spec.ts`** (atau `.spec.tsx` untuk komponen).
* Setiap blok `it()` wajib mengikuti struktur eksplisit **Arrange – Act – Assert (AAA)**:

```ts
import { describe, expect, it, vi } from "vitest";

describe("ApproveGoodsClaimUseCase", () => {
  it("should reduce qtyAvailable and mark claim as APPROVED when stock is sufficient", async () => {
    // Arrange
    const mockRepo = { findById: vi.fn(), updateWithLock: vi.fn() };
    // ... setup entity & input

    // Act
    const result = await useCase.execute(input);

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().status).toBe("APPROVED");
  });
});
```
