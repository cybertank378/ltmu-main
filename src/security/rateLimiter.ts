export interface RateLimitConfig {
  readonly windowMs: number;
  readonly maxRequests: number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

export interface RateLimiter {
  consume(key: string, nowMs?: number): RateLimitResult;
  reset(): void;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

export function createRateLimiter(config: RateLimitConfig): RateLimiter {
  const buckets = new Map<string, BucketEntry>();

  function consume(key: string, nowMs = Date.now()): RateLimitResult {
    const existing = buckets.get(key);
    if (!existing || nowMs >= existing.resetAt) {
      buckets.set(key, {
        count: 1,
        resetAt: nowMs + config.windowMs,
      });
      return {
        allowed: true,
        remaining: Math.max(0, config.maxRequests - 1),
        retryAfterSeconds: Math.ceil(config.windowMs / 1000),
      };
    }

    if (existing.count >= config.maxRequests) {
      const retryAfterMs = Math.max(0, existing.resetAt - nowMs);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
      };
    }

    existing.count += 1;
    return {
      allowed: true,
      remaining: Math.max(0, config.maxRequests - existing.count),
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - nowMs) / 1000),
      ),
    };
  }

  function reset(): void {
    buckets.clear();
  }

  return { consume, reset };
}

export function extractClientIp(headers: Headers): string {
  const cfIp = headers.get("cf-connecting-ip")?.trim();
  if (cfIp) {
    return cfIp;
  }
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  const realIp = headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export const authRateLimiters = {
  login: createRateLimiter({ windowMs: FIFTEEN_MINUTES_MS, maxRequests: 10 }),
  register: createRateLimiter({ windowMs: FIFTEEN_MINUTES_MS, maxRequests: 5 }),
  forgotPassword: createRateLimiter({
    windowMs: FIFTEEN_MINUTES_MS,
    maxRequests: 5,
  }),
  resetPassword: createRateLimiter({
    windowMs: FIFTEEN_MINUTES_MS,
    maxRequests: 5,
  }),
  verifyEmail: createRateLimiter({
    windowMs: FIFTEEN_MINUTES_MS,
    maxRequests: 10,
  }),
  changePassword: createRateLimiter({
    windowMs: FIFTEEN_MINUTES_MS,
    maxRequests: 5,
  }),
};

export const cmsRateLimiters = {
  contactLead: createRateLimiter({
    windowMs: FIFTEEN_MINUTES_MS,
    maxRequests: 5,
  }),
  mediaUpload: createRateLimiter({
    windowMs: FIFTEEN_MINUTES_MS,
    maxRequests: 30,
  }),
};
