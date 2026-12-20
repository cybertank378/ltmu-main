import { describe, expect, it } from "vitest";
import {
  isAllowedMutationOrigin,
  verifyDoubleSubmitCsrf,
} from "@/shared/lib/api/apiCsrf";

describe("apiCsrf", () => {
  it("should reject cross-site POST requests with untrusted Origin header", () => {
    // Arrange
    const request = new Request(
      "https://ltmnukotatangerang.com/api/auth/login",
      {
        method: "POST",
        headers: {
          host: "ltmnukotatangerang.com",
          origin: "https://evil-phishing.example",
        },
      },
    );

    // Act
    const allowed = isAllowedMutationOrigin(request);

    // Assert
    expect(allowed).toBe(false);
  });

  it("should allow same-origin POST requests and validate matching double-submit CSRF tokens", () => {
    // Arrange
    const request = new Request(
      "https://ltmnukotatangerang.com/api/auth/login",
      {
        method: "POST",
        headers: {
          host: "ltmnukotatangerang.com",
          origin: "https://ltmnukotatangerang.com",
        },
      },
    );
    const csrfToken = "a1b2c3d4e5f6g7h8i9j0";

    // Act
    const originAllowed = isAllowedMutationOrigin(request);
    const csrfMatch = verifyDoubleSubmitCsrf(csrfToken, csrfToken);
    const csrfMismatch = verifyDoubleSubmitCsrf(
      csrfToken,
      "wrong-token-value-00",
    );

    // Assert
    expect(originAllowed).toBe(true);
    expect(csrfMatch).toBe(true);
    expect(csrfMismatch).toBe(false);
  });
});
