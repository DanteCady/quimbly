import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const buckets = new Map<string, { count: number; resetAt: number }>();
const upstashLimiters = new Map<number, Ratelimit>();

function getUpstashLimiter(limit: number): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  let limiter = upstashLimiters.get(limit);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: new Redis({ url, token }),
      limiter: Ratelimit.slidingWindow(limit, "1 m"),
      analytics: false,
    });
    upstashLimiters.set(limit, limiter);
  }

  return limiter;
}

export function getWidgetRateLimit(): number {
  return Number(process.env.WIDGET_RATE_LIMIT_PER_MINUTE ?? 30);
}

function checkInMemoryRateLimit(
  key: string,
  limit: number,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count };
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs = 60_000
): Promise<{ allowed: boolean; remaining: number }> {
  const upstash = getUpstashLimiter(limit);
  if (!upstash) {
    return checkInMemoryRateLimit(key, limit, windowMs);
  }

  const result = await upstash.limit(key);
  return { allowed: result.success, remaining: result.remaining };
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}
