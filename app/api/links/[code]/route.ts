import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { urls } from '@/lib/db/schema';
import { verifyToken } from '@/lib/auth';
import { redis, keys } from '@/lib/redis';
import { eq, and } from 'drizzle-orm';

// DELETE /api/links/:code — soft-delete (deactivate) a link
export async function DELETE(
  request: NextRequest,
  { params }: { params: { code: string } },
) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { code } = params;

    // Only allow users to delete their own links
    const [link] = await db
      .select({ id: urls.id, userId: urls.userId })
      .from(urls)
      .where(and(eq(urls.shortCode, code), eq(urls.userId, user.userId)))
      .limit(1);

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    // Soft delete
    await db.update(urls).set({ isActive: false }).where(eq(urls.id, link.id));

    // Invalidate Redis cache immediately
    await redis.del(keys.url(code));

    return NextResponse.json({ message: 'Link deactivated successfully' });
  } catch (error) {
    console.error('[links:DELETE]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
