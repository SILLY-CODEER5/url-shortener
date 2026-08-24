import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { urls } from '@/lib/db/schema';
import { verifyToken } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

// GET /api/links — list authenticated user's links
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userLinks = await db
      .select({
        id:         urls.id,
        shortCode:  urls.shortCode,
        longUrl:    urls.longUrl,
        clickCount: urls.clickCount,
        createdAt:  urls.createdAt,
        expiresAt:  urls.expiresAt,
        isActive:   urls.isActive,
      })
      .from(urls)
      .where(and(eq(urls.userId, user.userId), eq(urls.isActive, true)))
      .orderBy(urls.createdAt);

    const base = process.env.NEXT_PUBLIC_BASE_URL ?? `https://${request.headers.get('host')}`;

    const enriched = userLinks.map((link) => ({
      ...link,
      shortUrl: `${base}/${link.shortCode}`,
    }));

    return NextResponse.json({ links: enriched.reverse() });
  } catch (error) {
    console.error('[links:GET]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
