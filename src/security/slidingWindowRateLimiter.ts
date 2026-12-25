export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

export interface RateLimiterStore {
  getTimestamps(key: string): number[];
  setTimestamps(key: string, timestamps: number[]): void;
  delete(key: string): void;
}

const DEFAULT_MAX_BUCKETS = 10_000;

class InMemoryRateLimiterStore implements RateLimiterStore {
  private readonly buckets = new Map<string, number[]>();
  private readonly maxBuckets: number;

  public constructor(maxBuckets = DEFAULT_MAX_BUCKETS) {
    this.maxBuckets = Math.max(1, maxBuckets);
  }

  public getTimestamps(key: string): number[] {
    return this.buckets.get(key) ?? [];
  }

  public setTimestamps(key: string, timestamps: number[]): void {
    if (timestamps.length === 0) {
      this.buckets.delete(key);
      return;
    }
    if (!this.buckets.has(key) && this.buckets.size >= this.maxBuckets) {
      const oldestKey = this.buckets.keys().next().value;
      if (oldestKey !== undefined) {
        this.buckets.delete(oldestKey);
      }
    }
    this.buckets.set(key, timestamps);
  }

  public delete(key: string): void {
    this.buckets.delete(key);
  }
}

export class SlidingWindowRateLimiter {
  private readonly maxRequests: number;
  private readonly windowMs: number;
  private readonly store: RateLimiterStore;

  public constructor(
    maxRequests: number,
    windowMs: number,
    store: RateLimiterStore = new InMemoryRateLimiterStore(),
  ) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.store = store;
  }

  public consume(key: string, nowMs: number = Date.now()): RateLimitResult {
    const windowStart = nowMs - this.windowMs;
    const activeTimestamps = this.store
      .getTimestamps(key)
      .filter((ts) => ts > windowStart);

    if (activeTimestamps.length >= this.maxRequests) {
      const oldest = activeTimestamps[0] ?? nowMs;
      const retryAfterMs = Math.max(1_000, oldest + this.windowMs - nowMs);
      this.store.setTimestamps(key, activeTimestamps);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1_000),
      };
    }

    const updated = [...activeTimestamps, nowMs];
    this.store.setTimestamps(key, updated);

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - updated.length),
      retryAfterSeconds: 0,
    };
  }

  public reset(key: string): void {
    this.store.delete(key);
  }
}

// 5 percobaan per 15 menit untuk loginAction
export const loginRateLimiter = new SlidingWindowRateLimiter(5, 15 * 60 * 1000);

// 5 request per 10 menit untuk submitDonationAction & submitContactAction
export const publicSubmissionRateLimiter = new SlidingWindowRateLimiter(
  5,
  10 * 60 * 1000,
);

// 20 upload per 10 menit per sesi admin untuk /api/upload
export const mediaUploadRateLimiter = new SlidingWindowRateLimiter(
  20,
  10 * 60 * 1000,
);

export function extractClientIpFromHeaders(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp && cfIp.trim().length > 0) {
    return cfIp.trim();
  }
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded && forwarded.trim().length > 0) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = headers.get("x-real-ip");
  if (realIp && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return "unknown";
}
