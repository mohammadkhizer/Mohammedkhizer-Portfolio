import { NextRequest } from 'next/server';

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_MUTATIONS_PER_WINDOW = 30;
const MAX_STORE_SIZE = 5000;

const store = new Map<string, { count: number; resetAt: number }>();

export function checkMutationRateLimit(req: NextRequest): {
  limited: boolean;
  retryAfterSeconds?: number;
} {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'anonymous';
  const now = Date.now();

  if (store.size > MAX_STORE_SIZE) {
    store.clear();
  }

  const record = store.get(ip);
  if (!record || now >= record.resetAt) {
    store.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { limited: false };
  }

  if (record.count >= MAX_MUTATIONS_PER_WINDOW) {
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }

  record.count += 1;
  return { limited: false };
}

