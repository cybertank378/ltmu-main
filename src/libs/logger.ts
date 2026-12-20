export type LogLevel = "info" | "warn" | "error";

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|cookie|authorization|apikey|api_key|pass|credential/i;

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 4) {
    return "[TRUNCATED]";
  }
  if (value === null || value === undefined) {
    return value;
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
    };
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        sanitized[key] = "[REDACTED]";
      } else {
        sanitized[key] = sanitizeValue(val, depth + 1);
      }
    }
    return sanitized;
  }
  return value;
}

function emitStructuredLog(
  level: LogLevel,
  event: string,
  meta?: Record<string, unknown>,
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    service: "ltmnu-portal",
    event,
    ...(meta ? { meta: sanitizeValue(meta) } : {}),
  };

  const serialized = JSON.stringify(entry);
  if (level === "error") {
    console.error(serialized);
  } else if (level === "warn") {
    console.warn(serialized);
  } else {
    console.info(serialized);
  }
}

export const logger = {
  info(event: string, meta?: Record<string, unknown>): void {
    emitStructuredLog("info", event, meta);
  },
  warn(event: string, meta?: Record<string, unknown>): void {
    emitStructuredLog("warn", event, meta);
  },
  error(event: string, meta?: Record<string, unknown>): void {
    emitStructuredLog("error", event, meta);
  },
};
