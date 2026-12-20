import { describe, expect, it } from "vitest";
import { SlidingWindowRateLimiter } from "../../../src/security/slidingWindowRateLimiter";

describe("SlidingWindowRateLimiter", () => {
  it("should allow requests up to maxRequests and block subsequent requests within window", () => {
    // Arrange
    const limiter = new SlidingWindowRateLimiter(3, 60_000);
    const key = "login:192.168.1.10";
    const startMs = 1_700_000_000_000;

    // Act
    const r1 = limiter.consume(key, startMs);
    const r2 = limiter.consume(key, startMs + 1_000);
    const r3 = limiter.consume(key, startMs + 2_000);
    const r4 = limiter.consume(key, startMs + 3_000);

    // Assert
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);
    expect(r2.allowed).toBe(true);
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);
    expect(r4.allowed).toBe(false);
    expect(r4.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("should allow requests again after the sliding window expires", () => {
    // Arrange
    const windowMs = 60_000;
    const limiter = new SlidingWindowRateLimiter(2, windowMs);
    const key = "contact:10.0.0.5";
    const startMs = 1_700_000_000_000;
    limiter.consume(key, startMs);
    limiter.consume(key, startMs + 500);
    const blocked = limiter.consume(key, startMs + 1_000);

    // Act
    const afterWindow = limiter.consume(key, startMs + windowMs + 1_000);

    // Assert
    expect(blocked.allowed).toBe(false);
    expect(afterWindow.allowed).toBe(true);
    expect(afterWindow.remaining).toBe(1);
  });
});
