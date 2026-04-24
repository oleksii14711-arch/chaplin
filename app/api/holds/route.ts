import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { supabaseServer } from '@/lib/supabase/server';
import { HoldCreateSchema } from '@/lib/zod/schemas';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const sb = supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!rateLimit(`hold:${user.id}`, 20, 60_000).ok)
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parse = HoldCreateSchema.safeParse(body);
  if (!parse.success)
    return NextResponse.json({ error: 'invalid' }, { status: 400 });

  const { sessionId, seatIds } = parse.data;
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session || session.isCancelled)
    return NextResponse.json({ error: 'session' }, { status: 404 });

  const expires = new Date(Date.now() + 10 * 60_000);

  try {
    const holds = await prisma.$transaction(
      async (tx) => {
        // Cleanup expired first
        await tx.seatHold.deleteMany({
          where: { sessionId, expiresAt: { lte: new Date() } },
        });
        const soldItems = await tx.orderItem.findMany({
          where: { seatId: { in: seatIds }, order: { sessionId, status: 'paid' } },
          select: { seatId: true },
        });
        if (soldItems.length)
          throw new Error('seat_sold');
        const out = [];
        for (const seatId of seatIds) {
          const h = await tx.seatHold.create({
            data: { sessionId, seatId, userId: user.id, expiresAt: expires },
          });
          out.push(h);
        }
        return out;
      },
      { isolationLevel: 'Serializable' }
    );
    return NextResponse.json({ holds });
  } catch (e) {
    const msg = (e as Error).message || 'conflict';
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}
