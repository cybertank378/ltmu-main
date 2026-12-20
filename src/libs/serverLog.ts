export type ServerLogLevel = "info" | "warn" | "error";

export const REDACTED_PLACEHOLDER = "[REDACTED]";

const SENSITIVE_KEY_PATTERNS: readonly RegExp[] = [
  /password/i,
  /passwd/i,
  /token/i,
  /cookie/i,
  /authorization/i,
  /secret/i,
  /takmir_session/i,
  /otp/i,
  /whatsapp/i,
  /phone/i,
  /apikey/i,
  /api_key/i,
];

function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEY_PATTERNS.some((pattern) => pattern.test(key));
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function redactSensitiveData(value: unknown, depth = 0): unknown {
  if (depth > 8) {
    return "[MAX_DEPTH]";
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1));
  }

  if (isPlainObject(value)) {
    const sanitized: Record<string, unknown> = {};
    for (const [key, entryValue] of Object.entries(value)) {
      if (isSensitiveKey(key)) {
        sanitized[key] = REDACTED_PLACEHOLDER;
      } else {
        sanitized[key] = redactSensitiveData(entryValue, depth + 1);
      }
    }
    return sanitized;
  }

  return value;
}

export function formatServerLogEntry(
  level: ServerLogLevel,
  message: string,
  context?: Record<string, unknown>,
): string {
  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(context ? { context: redactSensitiveData(context) } : {}),
  };
  return JSON.stringify(entry);
}

export function logInfo(
  message: string,
  context?: Record<string, unknown>,
): void {
  console.info(formatServerLogEntry("info", message, context));
}

export function logWarn(
  message: string,
  context?: Record<string, unknown>,
): void {
  console.warn(formatServerLogEntry("warn", message, context));
}

export function logError(
  message: string,
  context?: Record<string, unknown>,
): void {
  console.error(formatServerLogEntry("error", message, context));
}
