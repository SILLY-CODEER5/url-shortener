import { NextRequest, NextResponse } from 'next/server';
import { redis, keys } from '@/lib/redis';
import { db } from '@/lib/db';
import { urls } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

// ⚡ This route runs at the Vercel Edge — executes globally close to the user
export const runtime = 'edge';

export async function GET(
  _request: NextRequest,
  { params }: { params: { code: string } },
) {
  const { code } = params;

  try {
    // ── 1. Redis cache hit (< 1ms at edge) ────────────────────────────────────
    const cached = await redis.get<string>(keys.url(code));

    if (cached) {
      // Fire-and-forget click increment — never blocks the redirect
      redis.incr(keys.clicks(code)).catch(() => {});
      return NextResponse.redirect(cached, 302);
    }

    // ── 2. Cache miss → query Neon via HTTP ────────────────────────────────────
    const now = new Date();

    const [url] = await db
      .select({ longUrl: urls.longUrl, expiresAt: urls.expiresAt })
      .from(urls)
      .where(and(eq(urls.shortCode, code), eq(urls.isActive, true)))
      .limit(1);

    // Not found or expired
    if (!url || (url.expiresAt && url.expiresAt < now)) {
      return NextResponse.redirect(
        new URL('/not-found', _request.url),
        302,
      );
    }

    // ── 3. Populate cache & redirect ──────────────────────────────────────────
    // TTL: if expires soon, use remaining time; otherwise default 24h
    const ttl = url.expiresAt
      ? Math.floor((url.expiresAt.getTime() - now.getTime()) / 1000)
      : 86_400;

    // Set cache and increment counter concurrently
    await Promise.all([
      redis.setex(keys.url(code), ttl, url.longUrl),
      redis.incr(keys.clicks(code)),
    ]);

    return NextResponse.redirect(url.longUrl, 302);
  } catch (error) {
    console.error('[redirect]', code, error);
    return NextResponse.redirect(
      new URL('/not-found', _request.url),
      302,
    );
  }
}
