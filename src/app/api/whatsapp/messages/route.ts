import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getChatMessages, getChatSession } from "@/libs/whatsappChatStore";
import { extractClientIp, publicApiRateLimiters } from "@/security/rateLimiter";

const sessionIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{4,64}$/, "Format sessionId tidak valid.");

export async function GET(request: NextRequest): Promise<NextResponse> {
  const clientIp = extractClientIp(request.headers);
  const limit = publicApiRateLimiters.whatsappMessages.consume(clientIp);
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

  const rawSessionId = request.nextUrl.searchParams.get("sessionId") ?? "";
  const parsed = sessionIdSchema.safeParse(rawSessionId);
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

  const [chatSession, messages] = await Promise.all([
    getChatSession(parsed.data),
    getChatMessages(parsed.data),
  ]);

  return NextResponse.json(
    {
      success: true,
      sessionId: parsed.data,
      status: chatSession?.status ?? "OPEN",
      messages,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
