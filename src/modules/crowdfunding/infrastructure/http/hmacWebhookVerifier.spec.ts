import { describe, expect, it } from "vitest";
import {
  computeHmacSha256Hex,
  verifyHmacSha256Signature,
} from "@/modules/crowdfunding/infrastructure/http/hmacWebhookVerifier";

describe("hmacWebhookVerifier", () => {
  it("should verify valid HMAC-SHA256 webhook signature and reject tampered payloads", () => {
    // Arrange
    const secret = "ltmnu-payment-webhook-secret-key";
    const payload = JSON.stringify({
      paymentRef: "INV-2026-001",
      amount: 250000,
      status: "PAID",
    });
    const validSignature = `sha256=${computeHmacSha256Hex(payload, secret)}`;
    const tamperedPayload = JSON.stringify({
      paymentRef: "INV-2026-001",
      amount: 9999999,
      status: "PAID",
    });

    // Act
    const validCheck = verifyHmacSha256Signature(
      payload,
      validSignature,
      secret,
    );
    const tamperedCheck = verifyHmacSha256Signature(
      tamperedPayload,
      validSignature,
      secret,
    );
    const missingSecretCheck = verifyHmacSha256Signature(
      payload,
      validSignature,
      undefined,
    );

    // Assert
    expect(validCheck).toBe(true);
    expect(tamperedCheck).toBe(false);
    expect(missingSecretCheck).toBe(false);
  });
});
