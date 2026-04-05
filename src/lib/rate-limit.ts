import { RATE_LIMIT_WINDOW_MS } from '@/lib/constants';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * Simple in-memory rate limiter for MVP.
 * In production, replace with Redis or Vercel Edge Config.
 */
const store = new Map<string, RateLimitEntry>();

// Lazy cleanup instead of setInterval to avoid memory leaks in serverless
let lastCleanup = 0;
const CLEANUP_INTERVAL = 5 * 60 * 1000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * Check if a request is within the rate limit.
 * @param key - Unique identifier (e.g., IP + endpoint)
 * @param maxRequests - Maximum requests per window
 */
export function checkRateLimit(key: string, maxRequests: number): RateLimitResult {
  const now = Date.now();

  // Lazy cleanup of expired entries
  if (now - lastCleanup > CLEANUP_INTERVAL) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(k);
    }
    lastCleanup = now;
  }

  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    // New window
    store.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: maxRequests - 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt };
}

/**
 * Extract client IP from request headers.
 */
export function getClientIP(request: Request): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}
