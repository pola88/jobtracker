import 'server-only';

type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();

interface RateLimitOptions {
  key: string;
  limit: number;
  windowMs: number;
}

/**
 * Fixed-window, in-memory rate limiter.
 * State is per server instance, so on serverless it is best-effort:
 * swap the implementation for a shared store (e.g. Upstash Redis)
 * to enforce limits across instances.
 */
export function rateLimit({ key, limit, windowMs }: RateLimitOptions) {
  const now = Date.now();
  const current = windows.get(key);

  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  current.count += 1;
  const allowed = current.count <= limit;
  return {
    allowed,
    retryAfterSeconds: allowed ? 0 : Math.ceil((current.resetAt - now) / 1000),
  };
}

export function getClientIp(headers: Headers) {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    'unknown'
  );
}
