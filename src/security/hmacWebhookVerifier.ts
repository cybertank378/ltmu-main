import { createHmac, timingSafeEqual } from "node:crypto";

export function computeHmacSha256Hex(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
}

export function verifyHmacSha256Signature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string | undefined,
): boolean {
  if (!secret || secret.trim().length === 0 || !signatureHeader) {
    return false;
  }

  const normalizedSignature = signatureHeader
    .trim()
    .replace(/^sha256=/i, "")
    .toLowerCase();

  if (!/^[0-9a-f]{64}$/.test(normalizedSignature)) {
    return false;
  }

  const expected = computeHmacSha256Hex(rawBody, secret);
  const actualBuf = Buffer.from(normalizedSignature, "hex");
  const expectedBuf = Buffer.from(expected, "hex");

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(actualBuf, expectedBuf);
}
