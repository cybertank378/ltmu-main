import { describe, expect, it, vi } from "vitest";
import {
  extractTenantSubdomain,
  parseSafeHostname,
  TenantResolver,
  type TenantSubscriptionLookup,
} from "@/modules/tenant/application/services/TenantResolver";

function createLookup(): TenantSubscriptionLookup {
  return {
    findBySubdomainSlug: vi.fn(),
    findByCustomDomain: vi.fn(),
  };
}

describe("TenantResolver", () => {
  it("should resolve active Premium subdomain to tenant masjidId", async () => {
    // Arrange
    const lookup = createLookup();
    const now = new Date("2026-12-14T10:00:00.000Z");
    vi.mocked(lookup.findBySubdomainSlug).mockResolvedValue({
      id: "sub-01",
      masjidId: "masjid-al-ikhlas",
      subdomainSlug: "al-ikhlas",
      customDomain: null,
      tier: "PREMIUM",
      status: "ACTIVE",
      expiredAt: new Date("2027-12-14T10:00:00.000Z"),
    });
    const resolver = new TenantResolver(lookup);

    // Act
    const result = await resolver.resolveFromHostHeader(
      "al-ikhlas.ltmnukotatangerang.com",
      now,
    );

    // Assert
    expect(result.isSuccess).toBe(true);
    expect(result.getValue().masjidId).toBe("masjid-al-ikhlas");
    expect(result.getValue().tier).toBe("PREMIUM");
  });

  it("should reject expired subscription with 402 TENANT_SUBSCRIPTION_EXPIRED", async () => {
    // Arrange
    const lookup = createLookup();
    const now = new Date("2026-12-14T10:00:00.000Z");
    vi.mocked(lookup.findBySubdomainSlug).mockResolvedValue({
      id: "sub-expired",
      masjidId: "masjid-b",
      subdomainSlug: "masjid-b",
      customDomain: null,
      tier: "PREMIUM",
      status: "ACTIVE",
      expiredAt: new Date("2026-12-01T00:00:00.000Z"),
    });
    const resolver = new TenantResolver(lookup);

    // Act
    const result = await resolver.resolveFromHostHeader(
      "masjid-b.ltmnukotatangerang.com",
      now,
    );

    // Assert
    expect(result.isFailure).toBe(true);
    expect(result.getError().code).toBe("TENANT_SUBSCRIPTION_EXPIRED");
    expect(result.getError().statusCode).toBe(402);
  });

  it("should reject Host Header Injection and reserved subdomains", async () => {
    // Arrange
    const lookup = createLookup();
    const resolver = new TenantResolver(lookup);

    // Act
    const injected = await resolver.resolveFromHostHeader(
      "evil.com/admin@ltmnukotatangerang.com",
    );
    const reserved = await resolver.resolveFromHostHeader(
      "takmirdigital.ltmnukotatangerang.com",
    );

    // Assert
    expect(injected.isFailure).toBe(true);
    expect(injected.getError().code).toBe("INVALID_HOST_HEADER");
    expect(injected.getError().statusCode).toBe(400);
    expect(reserved.isFailure).toBe(true);
    expect(reserved.getError().code).toBe("RESERVED_OR_INVALID_SUBDOMAIN");
    expect(reserved.getError().statusCode).toBe(404);
  });

  it("should resolve Pro custom domain and reject non-Pro custom domain", async () => {
    // Arrange
    const lookup = createLookup();
    const now = new Date("2026-12-14T10:00:00.000Z");
    vi.mocked(lookup.findByCustomDomain)
      .mockResolvedValueOnce({
        id: "sub-pro",
        masjidId: "masjid-jami",
        subdomainSlug: "masjid-jami",
        customDomain: "masjidjami.or.id",
        tier: "PRO",
        status: "ACTIVE",
        expiredAt: new Date("2027-12-14T00:00:00.000Z"),
      })
      .mockResolvedValueOnce({
        id: "sub-prem",
        masjidId: "masjid-c",
        subdomainSlug: "masjid-c",
        customDomain: "masjidc.or.id",
        tier: "PREMIUM",
        status: "ACTIVE",
        expiredAt: new Date("2027-12-14T00:00:00.000Z"),
      });
    const resolver = new TenantResolver(lookup);

    // Act
    const proRes = await resolver.resolveFromHostHeader(
      "masjidjami.or.id",
      now,
    );
    const premRes = await resolver.resolveFromHostHeader("masjidc.or.id", now);

    // Assert
    expect(proRes.isSuccess).toBe(true);
    expect(proRes.getValue().masjidId).toBe("masjid-jami");
    expect(premRes.isFailure).toBe(true);
    expect(premRes.getError().code).toBe("CUSTOM_DOMAIN_REQUIRES_PRO");
  });

  it("should treat apex, www, localhost, and 127.0.0.1 as main portal hosts", () => {
    // Arrange
    const mainHosts = [
      "ltmnukotatangerang.com",
      "www.ltmnukotatangerang.com",
      "WWW.LTMNUKOTATANGERANG.COM:443",
      "www.ltmnukotatangerang.com:4000",
      "localhost:4000",
      "127.0.0.1:4001",
    ];

    // Act & Assert
    for (const host of mainHosts) {
      const parsed = parseSafeHostname(host);
      expect(parsed).not.toBeNull();
      expect(extractTenantSubdomain(parsed ?? "")).toBeNull();
    }
  });
});
