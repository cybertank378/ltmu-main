import Redis from "ioredis";
import { logger } from "@/libs/logger";

const MAX_RETRIES = 10;

const globalForRedis = globalThis as unknown as {
  ltmnuRedisClient?: Redis | null;
};

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export function getRedisClient(): Redis | null {
  if (isBuildPhase()) {
    return null;
  }

  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    return null;
  }

  if (globalForRedis.ltmnuRedisClient !== undefined) {
    return globalForRedis.ltmnuRedisClient;
  }

  try {
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      connectTimeout: 5_000,
      enableOfflineQueue: false,
      retryStrategy(times) {
        if (times > MAX_RETRIES) {
          return null;
        }
        return Math.min(times * 300, 3_000);
      },
    });

    client.on("error", (error) => {
      logger.error("redis_client_error", { error: error.message });
    });

    globalForRedis.ltmnuRedisClient = client;
    return client;
  } catch (error) {
    logger.error("redis_init_failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    globalForRedis.ltmnuRedisClient = null;
    return null;
  }
}

export async function ensureRedisConnected(client: Redis): Promise<boolean> {
  if (client.status === "ready") {
    return true;
  }
  if (client.status === "wait") {
    try {
      await client.connect();
      return true;
    } catch (error) {
      logger.error("redis_connect_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
      return false;
    }
  }
  return false;
}
