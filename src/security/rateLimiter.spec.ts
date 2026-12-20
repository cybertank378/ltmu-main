import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/security/rateLimiter";

describe("rateLimiter", () => {
  it("should block requests exceeding maxRequests within the window and reset after window expires", () => {
    // Arrange
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    const start = 1_000_000;

    // Act
    const first = limiter.consume("203.0.113.10", start);
    const second = limiter.consume("203.0.113.10", start + 1000);
    const third = limiter.consume("203.0.113.10", start + 2000);
    const afterWindow = limiter.consume("203.0.113.10", start + 61_000);

    // Assert
    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
    expect(afterWindow.allowed).toBe(true);
  });
});
