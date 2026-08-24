import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { urls } from '@/lib/db/schema';
import { shortenSchema } from '@/lib/validations';
import { encode, generateRandom } from '@/lib/base62';
import { verifyToken } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const token = request.cookies.get('token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // ── Validate input ────────────────────────────────────────────────────────
    const body = await request.json();
    const parsed = shortenSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 },
      );
    }

    const { url, customAlias, expiresAt } = parsed.data;
    const expiry = expiresAt ? new Date(expiresAt) : null;

    // ── Custom alias path ──────────────────────────────────────────────────────
    if (customAlias) {
      const taken = await db
        .select({ id: urls.id })
        .from(urls)
        .where(eq(urls.shortCode, customAlias))
        .limit(1);

      if (taken.length > 0) {
        return NextResponse.json(
          { error: 'This alias is already taken. Try another.' },
          { status: 409 },
        );
      }

      const [newUrl] = await db
        .insert(urls)
        .values({ shortCode: customAlias, longUrl: url, userId: user.userId, expiresAt: expiry })
        .returning();

      return NextResponse.json(buildResponse(newUrl.shortCode, newUrl.longUrl, newUrl.createdAt, request), { status: 201 });
    }

    // ── Auto-generated code path ──────────────────────────────────────────────
    // Insert with temp code → get DB id → re-derive Base62 code from id
    const tempCode = `tmp_${generateRandom()}`;

    const [inserted] = await db
      .insert(urls)
      .values({ shortCode: tempCode, longUrl: url, userId: user.userId, expiresAt: expiry })
      .returning({ id: urls.id, createdAt: urls.createdAt });

    const shortCode = encode(inserted.id);

    await db.update(urls).set({ shortCode }).where(eq(urls.id, inserted.id));

    return NextResponse.json(
      buildResponse(shortCode, url, inserted.createdAt, request),
      { status: 201 },
    );
  } catch (error) {
    console.error('[shorten]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function buildResponse(
  shortCode: string,
  longUrl: string,
  createdAt: Date,
  request: NextRequest,
) {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? `https://${request.headers.get('host')}`;
  return {
    shortCode,
    shortUrl:  `${base}/${shortCode}`,
    longUrl,
    createdAt,
  };
}
