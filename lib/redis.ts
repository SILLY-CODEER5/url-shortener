import { Redis } from '@upstash/redis';

// Upstash Redis client — works in Vercel Edge & Serverless via REST API
export const redis = new Redis({
  url:   process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// ─── Cache key helpers ────────────────────────────────────────────────────────
export const keys = {
  url:    (code: string) => `url:${code}`,
  clicks: (code: string) => `clicks:${code}`,
};
