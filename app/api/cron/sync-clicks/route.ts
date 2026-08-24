import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { urls } from '@/lib/db/schema';
import { redis } from '@/lib/redis';
import { eq, sql } from 'drizzle-orm';

// GET /api/cron/sync-clicks — Syncs click counts from Redis to PostgreSQL
export async function GET(request: Request) {
  try {
    // 1. Authenticate the cron job (Optional but recommended, e.g., checking a CRON_SECRET)
    const authHeader = request.headers.get('authorization');
    if (
      process.env.CRON_SECRET &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Find all click keys in Redis
    let cursor = 0;
    const clickKeys: string[] = [];

    do {
      const [nextCursor, keys] = await redis.scan(cursor, { match: 'clicks:*', count: 100 });
      cursor = typeof nextCursor === 'string' ? parseInt(nextCursor, 10) : nextCursor;
      if (keys.length > 0) {
        clickKeys.push(...keys);
      }
    } while (cursor !== 0);

    if (clickKeys.length === 0) {
      return NextResponse.json({ message: 'No clicks to sync' });
    }

    // 3. Process each key
    let totalSynced = 0;

    for (const key of clickKeys) {
      // Use Lua script to atomically GET and DEL the key to avoid losing clicks
      // that happen exactly between a separate GET and DEL.
      const script = `
        local v = redis.call('GET', KEYS[1])
        if v then redis.call('DEL', KEYS[1]) end
        return v
      `;
      
      const countStr = (await redis.eval(script, [key], [])) as string | null;
      
      if (countStr) {
        const count = parseInt(countStr, 10);
        if (!isNaN(count) && count > 0) {
          // Extract the shortCode from the key (format: "clicks:SHORTCODE")
          const shortCode = key.replace('clicks:', '');

          // Update Postgres
          await db
            .update(urls)
            .set({ clickCount: sql`${urls.clickCount} + ${count}` })
            .where(eq(urls.shortCode, shortCode));

          totalSynced += count;
        }
      }
    }

    return NextResponse.json({
      message: 'Successfully synced clicks',
      keysProcessed: clickKeys.length,
      totalClicksSynced: totalSynced,
    });
  } catch (error) {
    console.error('[cron:sync-clicks]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
