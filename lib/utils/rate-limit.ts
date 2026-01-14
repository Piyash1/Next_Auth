import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

// ============================================
// RATE LIMITING - Simple Functions
// Prevent abuse of API endpoints
// ============================================

// Create rate limiter only if Redis is configured
let ratelimit: Ratelimit | null = null;

if (
  process.env.UPSTASH_REDIS_REST_URL &&
  process.env.UPSTASH_REDIS_REST_TOKEN
) {
  const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });

  ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "10 s"), // 10 requests per 10 seconds
    analytics: true,
  });
}

/**
 * Check if a request should be rate limited
 * Returns null if allowed, or a Response if blocked
 */
export async function checkRateLimit(
  identifier: string
): Promise<NextResponse | null> {
  // Skip if rate limiting is not configured
  if (!ratelimit) {
    return null;
  }

  const result = await ratelimit.limit(identifier);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many requests. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": result.limit.toString(),
          "X-RateLimit-Remaining": result.remaining.toString(),
          "X-RateLimit-Reset": result.reset.toString(),
        },
      }
    );
  }

  return null; // Request allowed
}

/**
 * Get client IP from request headers
 */
export function getClientIp(request: Request): string {
  // Try various headers that might contain the real IP
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

/**
 * Create a rate limit identifier for auth endpoints
 */
export function getAuthRateLimitId(request: Request): string {
  const ip = getClientIp(request);
  return `auth:${ip}`;
}
