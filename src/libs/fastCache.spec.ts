import { describe, expect, it, vi } from "vitest";
import { getOrSetFastCache, invalidateFastCache } from "@/libs/fastCache";

describe("fastCache", () => {
  it("mengembalikan nilai cache selama TTL belum habis dan memuat ulang setelah invalidate", async () => {
    const key = "test:fast-cache:summary";
    const fetcher = vi.fn(async () => ({ total: 42 }));

    const first = await getOrSetFastCache(key, 60, fetcher);
    const second = await getOrSetFastCache(key, 60, fetcher);
    expect(first).toEqual({ total: 42 });
    expect(second).toEqual({ total: 42 });
    expect(fetcher).toHaveBeenCalledTimes(1);

    await invalidateFastCache(key);
    await getOrSetFastCache(key, 60, fetcher);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
