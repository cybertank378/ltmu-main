import { type NextRequest, NextResponse } from "next/server";
import { env } from "@/core/config/env";
import { logger } from "@/libs/logger";
import {
  appendChatMessage,
  closeChatSession,
  extractShortCode,
  findSessionIdByShortCode,
  markWebhookMessageProcessed,
} from "@/libs/whatsappChatStore";

const PORTAL_OUTGOING_MARKER = "*Pesan Baru dari Portal LTMNU*";
const CLOSE_COMMAND_REGEX = /^\/(selesai|close)\b/i;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function getString(
  obj: Record<string, unknown> | null,
  key: string,
): string | null {
  if (!obj) {
    return null;
  }
  const value = obj[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function extractMessageId(payload: Record<string, unknown>): string {
  const direct = getString(payload, "id");
  if (direct) {
    return direct;
  }
  const idObj = asRecord(payload.id);
  const serialized = getString(idObj, "_serialized");
  if (serialized) {
    return serialized;
  }
  const dataObj = asRecord(payload._data);
  const dataIdObj = asRecord(dataObj?.id);
  return getString(dataIdObj, "_serialized") ?? getString(dataObj, "id") ?? "";
}

function extractQuotedText(payload: Record<string, unknown>): string | null {
  const replyTo = asRecord(payload.replyTo);
  const fromReplyTo = getString(replyTo, "body") ?? getString(replyTo, "text");
  if (fromReplyTo) {
    return fromReplyTo;
  }

  const quotedMsg = asRecord(payload.quotedMsg);
  const fromQuoted =
    getString(quotedMsg, "body") ?? getString(quotedMsg, "caption");
  if (fromQuoted) {
    return fromQuoted;
  }

  const dataObj = asRecord(payload._data);
  const dataQuoted = asRecord(dataObj?.quotedMsg);
  const fromDataQuoted =
    getString(dataQuoted, "body") ?? getString(dataQuoted, "caption");
  if (fromDataQuoted) {
    return fromDataQuoted;
  }

  const extendedText = asRecord(
    asRecord(asRecord(dataObj?.message)?.extendedTextMessage)?.contextInfo,
  );
  const quotedMessage = asRecord(extendedText?.quotedMessage);
  return (
    getString(quotedMessage, "conversation") ??
    getString(asRecord(quotedMessage?.extendedTextMessage), "text")
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (env.WA_WEBHOOK_SECRET) {
    const provided =
      request.headers.get("x-waha-webhook-secret")?.trim() ??
      request.headers.get("x-api-key")?.trim() ??
      "";
    if (provided !== env.WA_WEBHOOK_SECRET) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const root = asRecord(rawBody);
  if (!root) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const eventName = getString(root, "event");
  if (eventName && eventName !== "message" && eventName !== "message.any") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const payload = asRecord(root.payload);
  if (!payload) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const messageText = (
    getString(payload, "body") ??
    getString(payload, "text") ??
    getString(asRecord(payload._data), "body") ??
    ""
  ).trim();

  if (!messageText) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (messageText.includes(PORTAL_OUTGOING_MARKER)) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const quotedText = extractQuotedText(payload);
  const shortCode =
    (quotedText ? extractShortCode(quotedText) : null) ??
    extractShortCode(messageText);

  if (!shortCode) {
    return NextResponse.json({ ok: true, matched: false });
  }

  const wahaMessageId = extractMessageId(payload);
  if (wahaMessageId) {
    const isFresh = await markWebhookMessageProcessed(wahaMessageId);
    if (!isFresh) {
      return NextResponse.json({ ok: true, duplicate: true });
    }
  }

  const sessionId = await findSessionIdByShortCode(shortCode);
  if (!sessionId) {
    return NextResponse.json({ ok: true, matched: false, shortCode });
  }

  const cleanedText = messageText
    .replace(/\[#CHAT-[A-Z0-9]{4,12}\]/gi, "")
    .trim();

  if (!cleanedText) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (CLOSE_COMMAND_REGEX.test(cleanedText)) {
    try {
      await appendChatMessage(sessionId, {
        sender: "ADMIN",
        text: "Sesi chat telah diselesaikan oleh Sekretariat.",
        wahaMessageId: wahaMessageId || undefined,
      });
      await closeChatSession(sessionId);
    } catch (error) {
      logger.error("whatsapp_webhook_close_failed", {
        sessionId,
        shortCode,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    return NextResponse.json({ ok: true, closed: true, sessionId, shortCode });
  }

  try {
    await appendChatMessage(sessionId, {
      sender: "ADMIN",
      text: cleanedText,
      wahaMessageId: wahaMessageId || undefined,
    });
  } catch (error) {
    logger.error("whatsapp_webhook_save_failed", {
      sessionId,
      shortCode,
      error: error instanceof Error ? error.message : String(error),
    });
  }

  return NextResponse.json({ ok: true, matched: true, sessionId, shortCode });
}
