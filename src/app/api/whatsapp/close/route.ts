import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { closeChatSession } from "@/libs/whatsappChatStore";
import { cmsRateLimiters, extractClientIp } from "@/security/rateLimiter";

const closeSessionSchema = z.object({
  sessionId: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{4,64}$/, "Format sessionId tidak valid."),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const clientIp = extractClientIp(request.headers);
  const limit = cmsRateLimiters.whatsappSend.consume(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message: "Terlalu banyak permintaan. Silakan coba sesaat lagi.",
        },
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_JSON",
          message: "Format data permintaan tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const parsed = closeSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_SESSION_ID",
          message: "Parameter sessionId tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  await closeChatSession(parsed.data.sessionId);

  return NextResponse.json({
    success: true,
    sessionId: parsed.data.sessionId,
    status: "CLOSED",
  });
}
