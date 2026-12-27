import { describe, expect, it, vi } from "vitest";
import { EvaluateSecurityScoreUseCase } from "@/modules/security/application/usecases/EvaluateSecurityScoreUseCase";
import type {
  SecurityEnvProviderPort,
  SecurityHeaderProbePort,
} from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";

describe("EvaluateSecurityScoreUseCase", () => {
  it("menggabungkan hasil probe header dan snapshot env ke laporan skor", async () => {
    const headerProbe: SecurityHeaderProbePort = {
      probe: vi.fn().mockResolvedValue({
        headersAvailable: true,
        headers: {
          "strict-transport-security": "max-age=63072000; includeSubDomains",
          "content-security-policy": "default-src 'self'",
          "x-content-type-options": "nosniff",
          "x-frame-options": "DENY",
          "referrer-policy": "strict-origin-when-cross-origin",
          "permissions-policy": "camera=()",
        },
      }),
    };
    const envProvider: SecurityEnvProviderPort = {
      getSnapshot: vi.fn().mockReturnValue({
        hasStrongSessionSecret: true,
        hasStrongJwtSecret: true,
        ssoCookieSecure: true,
        isProduction: true,
      }),
    };

    const useCase = new EvaluateSecurityScoreUseCase(headerProbe, envProvider);
    const result = await useCase.execute("https://www.ltmnukotatangerang.com");

    expect(headerProbe.probe).toHaveBeenCalledWith(
      "https://www.ltmnukotatangerang.com",
    );
    expect(result.report.score).toBe(100);
    expect(result.report.grade).toBe("A+");
    expect(result.targetUrl).toBe("https://www.ltmnukotatangerang.com");
  });
});
