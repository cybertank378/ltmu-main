import { describe, expect, it } from "vitest";
import {
  buildPremiumSubdomainUrl,
  isValidTenantSubdomainSlug,
} from "@/sections/dashboard/premiumBridge";

describe("premiumBridge", () => {
  it("should build valid HTTPS premium subdomain URL for verified masjid slug", () => {
    // Arrange
    const slug = "masjid-al-ikhlas";

    // Act
    const url = buildPremiumSubdomainUrl(slug);

    // Assert
    expect(url).toBe("https://masjid-al-ikhlas.ltmnukotatangerang.com");
  });

  it("should reject reserved subdomains and host header injection attempts", () => {
    // Arrange
    const invalidSlugs = [
      "www",
      "api",
      "admin",
      "takmirdigital",
      "evil.com/path",
      "-leading-dash",
      "bad_underscore",
      "",
      null,
    ];

    // Act
    const results = invalidSlugs.map((slug) => ({
      valid: isValidTenantSubdomainSlug(slug),
      url: buildPremiumSubdomainUrl(slug),
    }));

    // Assert
    for (const item of results) {
      expect(item.valid).toBe(false);
      expect(item.url).toBeNull();
    }
  });
});
