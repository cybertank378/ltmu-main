import { type NextRequest, NextResponse } from "next/server";
import { createPremiumEcosystemController } from "@/app/api/premium/_factory";
import { extractClientIp, publicApiRateLimiters } from "@/security/rateLimiter";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const ip = extractClientIp(request.headers);
  const quota = publicApiRateLimiters.tvSummary.consume(ip);
  if (!quota.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: "Terlalu banyak permintaan ringkasan TV.",
        },
      },
      {
        status: 429,
        headers: { "Retry-After": String(quota.retryAfterSeconds) },
      },
    );
  }

  return createPremiumEcosystemController().getTvSummary(request);
}
