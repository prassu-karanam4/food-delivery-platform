import Redis from "ioredis";
import { env } from "@/config/env";
import { logger } from "@/config/logger";

/**
 * A single shared Redis client. Used for:
 *  - Caching hot reads (restaurant listings, menu data) with short TTLs
 *  - OTP attempt/resend throttling (see middleware/rateLimiter.ts)
 *  - Socket.IO's Redis adapter (config/socket.ts) so real-time events
 *    fan out correctly across multiple server instances
 */
export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on("connect", () => logger.info("Redis connected"));
redis.on("error", (err) => logger.error(`Redis error: ${err.message}`));

export async function connectRedis(): Promise<void> {
  await redis.connect();
}

/** Generic cache-aside helper: read from Redis, fall back to `fetcher`, then cache the result. */
export async function getOrSetCache<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T> {
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached) as T;

  const fresh = await fetcher();
  await redis.set(key, JSON.stringify(fresh), "EX", ttlSeconds);
  return fresh;
}

export async function invalidateCache(pattern: string): Promise<void> {
  const keys = await redis.keys(pattern);
  if (keys.length > 0) await redis.del(...keys);
}
