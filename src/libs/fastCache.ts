export interface FastCacheStore {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

interface CacheEntry {
  readonly value: unknown;
  readonly expiresAt: number;
}

const DEFAULT_MAX_ENTRIES = 1_000;

class BoundedMemoryCacheStore implements FastCacheStore {
  private readonly entries = new Map<string, CacheEntry>();
  private readonly maxEntries: number;

  public constructor(maxEntries = DEFAULT_MAX_ENTRIES) {
    this.maxEntries = Math.max(1, maxEntries);
  }

  public async get<T>(key: string): Promise<T | null> {
    const entry = this.entries.get(key);
    if (!entry) {
      return null;
    }
    if (Date.now() >= entry.expiresAt) {
      this.entries.delete(key);
      return null;
    }
    return entry.value as T;
  }

  public async set<T>(
    key: string,
    value: T,
    ttlSeconds: number,
  ): Promise<void> {
    const now = Date.now();
    if (!this.entries.has(key) && this.entries.size >= this.maxEntries) {
      for (const [entryKey, entry] of this.entries) {
        if (now >= entry.expiresAt) {
          this.entries.delete(entryKey);
        }
      }
      while (this.entries.size >= this.maxEntries) {
        const oldestKey = this.entries.keys().next().value;
        if (oldestKey === undefined) {
          break;
        }
        this.entries.delete(oldestKey);
      }
    }
    this.entries.set(key, {
      value,
      expiresAt: now + Math.max(1, ttlSeconds) * 1000,
    });
  }

  public async del(key: string): Promise<void> {
    this.entries.delete(key);
  }
}

let activeStore: FastCacheStore = new BoundedMemoryCacheStore();

export function setFastCacheStore(store: FastCacheStore): void {
  activeStore = store;
}

export async function getOrSetFastCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const cached = await activeStore.get<T>(key);
  if (cached !== null) {
    return cached;
  }
  const fresh = await fetcher();
  await activeStore.set(key, fresh, ttlSeconds);
  return fresh;
}

export async function invalidateFastCache(key: string): Promise<void> {
  await activeStore.del(key);
}
