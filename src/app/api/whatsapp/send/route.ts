import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/core/config/env";
import { logger } from "@/libs/logger";
import { getCachedSiteSettings } from "@/libs/publicCachedQueries";
import { cmsRateLimiters, extractClientIp } from "@/security/rateLimiter";

const sendWhatsappSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp tidak valid.")
    .max(25, "Nomor WhatsApp terlalu panjang."),
  message: z
    .string()
    .trim()
    .min(5, "Pesan minimal 5 karakter.")
    .max(1500, "Pesan maksimal 1500 karakter."),
});

function normalizeIndonesianPhone(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, "");
  if (digits.length < 9 || digits.length > 16) {
    return null;
  }
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const clientIp = extractClientIp(request.headers);
  const limit = cmsRateLimiters.whatsappSend.consume(clientIp);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "RATE_LIMITED",
          message:
            "Terlalu banyak percobaan pengiriman pesan. Silakan coba lagi beberapa menit lagi.",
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

  const parsed = sendWhatsappSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Mohon lengkapi nama, nomor WhatsApp, dan pesan dengan benar.",
        },
      },
      { status: 400 },
    );
  }

  const senderPhone = normalizeIndonesianPhone(parsed.data.phone);
  if (!senderPhone) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_PHONE",
          message: "Nomor WhatsApp pengirim tidak valid.",
        },
      },
      { status: 400 },
    );
  }

  const baseUrl = env.WA_SELF_HOSTED_BASE_URL?.replace(/\/+$/, "");
  if (!baseUrl) {
    logger.error("whatsapp_gateway_not_configured");
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message:
            "Layanan WhatsApp sedang belum tersedia. Silakan gunakan halaman Kontak.",
        },
      },
      { status: 503 },
    );
  }

  let rawTarget = env.WA_SEKRETARIAT_NUMBER;
  if (!rawTarget) {
    try {
      const settings = await getCachedSiteSettings();
      rawTarget = settings?.whatsappNumber ?? undefined;
    } catch {
      rawTarget = undefined;
    }
  }

  const targetDigits = rawTarget ? normalizeIndonesianPhone(rawTarget) : null;
  if (!targetDigits) {
    logger.error("whatsapp_target_number_missing");
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "SERVICE_UNAVAILABLE",
          message:
            "Nomor tujuan Sekretariat belum dikonfigurasi. Silakan coba beberapa saat lagi.",
        },
      },
      { status: 503 },
    );
  }

  const session = env.WA_SELF_HOSTED_SESSION || "default";
  const text = [
    "*Pesan Baru dari Portal LTMNU*",
    `Nama: ${parsed.data.name}`,
    `No. WA: ${senderPhone}`,
    "",
    parsed.data.message,
  ].join("\n");

  const chatId = `${targetDigits}@c.us`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (env.WA_SELF_HOSTED_API_KEY) {
    headers["X-Api-Key"] = env.WA_SELF_HOSTED_API_KEY;
  }

  try {
    const response = await fetch(`${baseUrl}/api/sendText`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        session,
        chatId,
        text,
      }),
      signal: AbortSignal.timeout(20_000),
    });

    if (!response.ok) {
      const responseBody = await response
        .text()
        .then((raw) => raw.slice(0, 500))
        .catch(() => "");
      logger.error("whatsapp_gateway_send_failed", {
        status: response.status,
        session,
        chatId,
        responseBody,
      });
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "GATEWAY_ERROR",
            message:
              "Pesan gagal diteruskan ke Sekretariat. Silakan coba kembali sebentar lagi.",
          },
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Pesan berhasil dikirim ke WhatsApp Sekretariat LTMNU Kota Tangerang.",
    });
  } catch (error) {
    logger.error("whatsapp_gateway_unreachable", {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "GATEWAY_UNREACHABLE",
          message:
            "Tidak dapat terhubung ke layanan WhatsApp saat ini. Silakan coba beberapa saat lagi.",
        },
      },
      { status: 502 },
    );
  }
}
