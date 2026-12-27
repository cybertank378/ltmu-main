import { describe, expect, it } from "vitest";
import { evaluateSecurityScore } from "@/modules/security/domain/services/SecurityScoreEvaluator";

describe("evaluateSecurityScore", () => {
  it("memberikan skor 100 dan grade A+ ketika seluruh header & konfigurasi aman", () => {
    const report = evaluateSecurityScore({
      headersAvailable: true,
      headers: {
        "strict-transport-security":
          "max-age=63072000; includeSubDomains; preload",
        "content-security-policy": "default-src 'self'",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=(), microphone=()",
      },
      hasStrongSessionSecret: true,
      hasStrongJwtSecret: true,
      ssoCookieSecure: true,
      isProduction: true,
    });

    expect(report.score).toBe(100);
    expect(report.grade).toBe("A+");
    expect(report.failedCount).toBe(0);
    expect(report.warnedCount).toBe(0);
  });

  it("mengurangi skor jika ada header bocor atau secret lemah", () => {
    const report = evaluateSecurityScore({
      headersAvailable: true,
      headers: {
        "x-powered-by": "Next.js",
        "x-content-type-options": "nosniff",
      },
      hasStrongSessionSecret: false,
      hasStrongJwtSecret: true,
      ssoCookieSecure: false,
      isProduction: true,
    });

    expect(report.score).toBeLessThan(50);
    expect(report.failedCount).toBeGreaterThan(0);
    expect(
      report.checks.find((c) => c.id === "no-leaked-headers")?.status,
    ).toBe("warn");
  });

  it("memberi peringatan jika script-src masih mengandung unsafe-inline", () => {
    const report = evaluateSecurityScore({
      headersAvailable: true,
      headers: {
        "strict-transport-security":
          "max-age=63072000; includeSubDomains; preload",
        "content-security-policy":
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=(), microphone=()",
      },
      hasStrongSessionSecret: true,
      hasStrongJwtSecret: true,
      ssoCookieSecure: true,
      isProduction: true,
    });

    const cspCheck = report.checks.find((c) => c.id === "csp");
    expect(cspCheck?.status).toBe("warn");
    expect(cspCheck?.points).toBe(10);
    expect(report.score).toBe(90);
    expect(report.grade).toBe("A");
  });

  it("lulus penuh untuk script-src berbasis nonce meskipun style-src memakai unsafe-inline", () => {
    const report = evaluateSecurityScore({
      headersAvailable: true,
      headers: {
        "strict-transport-security":
          "max-age=63072000; includeSubDomains; preload",
        "content-security-policy":
          "default-src 'self'; script-src 'self' 'nonce-abc123' 'strict-dynamic'; style-src 'self' 'unsafe-inline'",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=(), microphone=()",
      },
      hasStrongSessionSecret: true,
      hasStrongJwtSecret: true,
      ssoCookieSecure: true,
      isProduction: true,
    });

    const cspCheck = report.checks.find((c) => c.id === "csp");
    expect(cspCheck?.status).toBe("pass");
    expect(cspCheck?.points).toBe(20);
    expect(report.score).toBe(100);
    expect(report.grade).toBe("A+");
  });
});
