import { randomBytes, randomUUID } from "node:crypto";
import { logger } from "@/libs/logger";
import { ensureRedisConnected, getRedisClient } from "@/libs/redis";

export type WhatsAppChatSender = "USER" | "ADMIN";
export type WhatsAppChatStatus = "OPEN" | "CLOSED";

export interface WhatsAppChatSession {
  readonly sessionId: string;
  readonly shortCode: string;
  readonly visitorName: string;
  readonly visitorPhone: string;
  readonly status?: WhatsAppChatStatus;
  readonly closedAt?: string;
  readonly createdAt: string;
}

export interface WhatsAppChatMessage {
  readonly id: string;
  readonly sender: WhatsAppChatSender;
  readonly text: string;
  readonly wahaMessageId?: string;
  readonly createdAt: string;
}

const CHAT_TTL_SECONDS = 604_800; // 7 hari
const CLOSED_TTL_SECONDS = 3_600; // 1 jam setelah sesi ditutup
const DEDUP_TTL_SECONDS = 86_400; // 24 jam
const SHORT_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CHAT_TAG_REGEX = /\[#CHAT-([A-Z0-9]{4,12})\]/i;

const globalMemory = globalThis as unknown as {
  waMemorySessions?: Map<string, WhatsAppChatSession>;
  waMemoryCodes?: Map<string, string>;
  waMemoryMessages?: Map<string, WhatsAppChatMessage[]>;
  waMemoryDedupe?: Map<string, number>;
};

function getMemorySessions(): Map<string, WhatsAppChatSession> {
  if (!globalMemory.waMemorySessions) {
    globalMemory.waMemorySessions = new Map();
  }
  return globalMemory.waMemorySessions;
}

function getMemoryCodes(): Map<string, string> {
  if (!globalMemory.waMemoryCodes) {
    globalMemory.waMemoryCodes = new Map();
  }
  return globalMemory.waMemoryCodes;
}

function getMemoryMessages(): Map<string, WhatsAppChatMessage[]> {
  if (!globalMemory.waMemoryMessages) {
    globalMemory.waMemoryMessages = new Map();
  }
  return globalMemory.waMemoryMessages;
}

function getMemoryDedupe(): Map<string, number> {
  if (!globalMemory.waMemoryDedupe) {
    globalMemory.waMemoryDedupe = new Map();
  }
  return globalMemory.waMemoryDedupe;
}

function sessionKey(sessionId: string): string {
  return `chat:session:${sessionId}`;
}

function codeKey(shortCode: string): string {
  return `chat:code:${shortCode}`;
}

function messagesKey(sessionId: string): string {
  return `chat:messages:${sessionId}`;
}

function dedupKey(wahaMessageId: string): string {
  return `chat:dedup:${wahaMessageId}`;
}

function generateShortCode(length = 6): string {
  const bytes = randomBytes(length);
  let code = "";
  for (let i = 0; i < length; i += 1) {
    const index = (bytes[i] ?? 0) % SHORT_CODE_ALPHABET.length;
    code += SHORT_CODE_ALPHABET[index] ?? "A";
  }
  return code;
}

export function extractShortCode(text: string): string | null {
  const match = text.match(CHAT_TAG_REGEX);
  const captured = match?.[1];
  return captured ? captured.toUpperCase() : null;
}

export async function resolveOrCreateChatSession(input: {
  readonly sessionId?: string;
  readonly visitorName: string;
  readonly visitorPhone: string;
}): Promise<WhatsAppChatSession> {
  const client = getRedisClient();
  const canUseRedis = client !== null && (await ensureRedisConnected(client));

  if (input.sessionId) {
    if (canUseRedis && client) {
      try {
        const existingRaw = await client.get(sessionKey(input.sessionId));
        if (existingRaw) {
          const parsed = JSON.parse(existingRaw) as WhatsAppChatSession;
          if (
            parsed?.sessionId &&
            parsed?.shortCode &&
            parsed.status !== "CLOSED"
          ) {
            await client.expire(sessionKey(parsed.sessionId), CHAT_TTL_SECONDS);
            await client.expire(codeKey(parsed.shortCode), CHAT_TTL_SECONDS);
            return parsed;
          }
        }
      } catch (error) {
        logger.error("whatsapp_redis_session_get_error", {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    const memExisting = getMemorySessions().get(input.sessionId);
    if (memExisting && memExisting.status !== "CLOSED") {
      return memExisting;
    }
  }

  const newSessionId = randomUUID();
  let shortCode = generateShortCode(6);

  if (canUseRedis && client) {
    try {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const taken = await client.exists(codeKey(shortCode));
        if (taken === 0) {
          break;
        }
        shortCode = generateShortCode(6);
      }
      const session: WhatsAppChatSession = {
        sessionId: newSessionId,
        shortCode,
        visitorName: input.visitorName,
        visitorPhone: input.visitorPhone,
        status: "OPEN",
        createdAt: new Date().toISOString(),
      };
      await client.set(
        sessionKey(newSessionId),
        JSON.stringify(session),
        "EX",
        CHAT_TTL_SECONDS,
      );
      await client.set(
        codeKey(shortCode),
        newSessionId,
        "EX",
        CHAT_TTL_SECONDS,
      );
      return session;
    } catch (error) {
      logger.error("whatsapp_redis_session_set_error", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const memCodes = getMemoryCodes();
  while (memCodes.has(shortCode)) {
    shortCode = generateShortCode(6);
  }
  const fallbackSession: WhatsAppChatSession = {
    sessionId: newSessionId,
    shortCode,
    visitorName: input.visitorName,
    visitorPhone: input.visitorPhone,
    status: "OPEN",
    createdAt: new Date().toISOString(),
  };
  getMemorySessions().set(newSessionId, fallbackSession);
  memCodes.set(shortCode, newSessionId);
  return fallbackSession;
}

export async function getChatSession(
  sessionId: string,
): Promise<WhatsAppChatSession | null> {
  const client = getRedisClient();
  if (client && (await ensureRedisConnected(client))) {
    try {
      const raw = await client.get(sessionKey(sessionId));
      if (raw) {
        const parsed = JSON.parse(raw) as WhatsAppChatSession;
        if (parsed?.sessionId) {
          return parsed;
        }
      }
    } catch (error) {
      logger.error("whatsapp_redis_session_read_error", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return getMemorySessions().get(sessionId) ?? null;
}

export async function closeChatSession(sessionId: string): Promise<boolean> {
  const existing = await getChatSession(sessionId);
  const closedSession: WhatsAppChatSession | null = existing
    ? {
        ...existing,
        status: "CLOSED",
        closedAt: new Date().toISOString(),
      }
    : null;

  const client = getRedisClient();
  if (client && (await ensureRedisConnected(client))) {
    try {
      if (existing?.shortCode) {
        await client.del(codeKey(existing.shortCode));
      }
      if (closedSession) {
        await client.set(
          sessionKey(sessionId),
          JSON.stringify(closedSession),
          "EX",
          CLOSED_TTL_SECONDS,
        );
        await client.expire(messagesKey(sessionId), CLOSED_TTL_SECONDS);
      } else {
        await client.del(sessionKey(sessionId));
        await client.del(messagesKey(sessionId));
      }
      return true;
    } catch (error) {
      logger.error("whatsapp_redis_close_error", {
        sessionId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const memSessions = getMemorySessions();
  const memCodes = getMemoryCodes();
  if (existing?.shortCode) {
    memCodes.delete(existing.shortCode);
  }
  if (closedSession) {
    memSessions.set(sessionId, closedSession);
  } else {
    memSessions.delete(sessionId);
    getMemoryMessages().delete(sessionId);
  }
  return true;
}

export async function findSessionIdByShortCode(
  shortCode: string,
): Promise<string | null> {
  const normalized = shortCode.trim().toUpperCase();
  if (!normalized) {
    return null;
  }

  const client = getRedisClient();
  if (client && (await ensureRedisConnected(client))) {
    try {
      const sessionId = await client.get(codeKey(normalized));
      if (sessionId) {
        await client.expire(codeKey(normalized), CHAT_TTL_SECONDS);
        return sessionId;
      }
    } catch (error) {
      logger.error("whatsapp_redis_code_lookup_error", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return getMemoryCodes().get(normalized) ?? null;
}

export async function appendChatMessage(
  sessionId: string,
  input: {
    readonly sender: WhatsAppChatSender;
    readonly text: string;
    readonly wahaMessageId?: string;
  },
): Promise<WhatsAppChatMessage> {
  const message: WhatsAppChatMessage = {
    id: randomUUID(),
    sender: input.sender,
    text: input.text,
    ...(input.wahaMessageId ? { wahaMessageId: input.wahaMessageId } : {}),
    createdAt: new Date().toISOString(),
  };

  const client = getRedisClient();
  if (client && (await ensureRedisConnected(client))) {
    try {
      const key = messagesKey(sessionId);
      await client.rpush(key, JSON.stringify(message));
      await client.expire(key, CHAT_TTL_SECONDS);
      await client.expire(sessionKey(sessionId), CHAT_TTL_SECONDS);
      return message;
    } catch (error) {
      logger.error("whatsapp_redis_append_error", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const memMessages = getMemoryMessages();
  const list = memMessages.get(sessionId) ?? [];
  list.push(message);
  memMessages.set(sessionId, list);
  return message;
}

export async function getChatMessages(
  sessionId: string,
): Promise<readonly WhatsAppChatMessage[]> {
  const client = getRedisClient();
  if (client && (await ensureRedisConnected(client))) {
    try {
      const rawItems = await client.lrange(messagesKey(sessionId), 0, -1);
      const messages: WhatsAppChatMessage[] = [];
      for (const raw of rawItems) {
        try {
          const parsed = JSON.parse(raw) as WhatsAppChatMessage;
          if (
            parsed &&
            typeof parsed.id === "string" &&
            typeof parsed.text === "string" &&
            (parsed.sender === "USER" || parsed.sender === "ADMIN") &&
            typeof parsed.createdAt === "string"
          ) {
            messages.push(parsed);
          }
        } catch {
          // Lewati item corrupt
        }
      }
      return messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    } catch (error) {
      logger.error("whatsapp_redis_read_error", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const list = getMemoryMessages().get(sessionId) ?? [];
  return [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function markWebhookMessageProcessed(
  wahaMessageId: string,
): Promise<boolean> {
  const trimmed = wahaMessageId.trim();
  if (!trimmed) {
    return true;
  }

  const client = getRedisClient();
  if (client && (await ensureRedisConnected(client))) {
    try {
      const result = await client.set(
        dedupKey(trimmed),
        "1",
        "EX",
        DEDUP_TTL_SECONDS,
        "NX",
      );
      return result === "OK";
    } catch (error) {
      logger.error("whatsapp_redis_dedup_error", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const memDedupe = getMemoryDedupe();
  const now = Date.now();
  const existing = memDedupe.get(trimmed);
  if (existing && existing > now) {
    return false;
  }
  memDedupe.set(trimmed, now + DEDUP_TTL_SECONDS * 1000);
  return true;
}
