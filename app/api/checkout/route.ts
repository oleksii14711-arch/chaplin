import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { supabaseServer } from '@/lib/supabase/server';
import { CheckoutSchema } from '@/lib/zod/schemas';
import { buildLiqpayCheckout } from '@/lib/liqpay/checkout';
import { rateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const sb = supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!rateLimit(`checkout:${user.id}`, 10, 60_000).ok)
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });

  const parse = CheckoutSchema.safeParse(await req.json().catch(() => null));
  if (!parse.success)
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { sessionId, holdIds } = parse.data;

  try {
    const order = await prisma.$transaction(
      async (tx) => {
        const holds = await tx.seatHold.findMany({
          where: {
            id: { in: holdIds },
            userId: user.id,
            sessionId,
            expiresAt: { gt: new Date() },
          },
          include: { seat: true },
        });
        if (holds.length !== holdIds.length) throw new Error('holds_expired');
        const session = await tx.session.findUnique({
          where: { id: sessionId },
        });
        if (!session || session.isCancelled) throw new Error('session');

        const priceFor = (kind: string) =>
          kind === 'vip'
            ? session.vipPriceUah
            : kind === 'love'
              ? session.lovePriceUah
              : session.basePriceUah;
        const total = holds.reduce((s, h) => s + priceFor(h.seat.kind), 0);

        const order = await tx.order.create({
          data: {
            userId: user.id,
            sessionId,
            totalUah: total,
            status: 'pending',
            liqpayOrderId: `chaplin-${Date.now()}-${user.id.slice(0, 6)}`,
          },
        });
        for (const h of holds) {
          await tx.orderItem.create({
            data: {
              orderId: order.id,
              seatId: h.seatId,
              priceUah: priceFor(h.seat.kind),
            },
          });
        }
        await tx.seatHold.updateMany({
          where: { id: { in: holdIds } },
          data: { orderId: order.id },
        });
        return order;
      },
      { isolationLevel: 'Serializable' }
    );

    const pay = buildLiqpayCheckout({
      orderId: order.liqpayOrderId!,
      amountUah: order.totalUah,
      description: `CHAPLIN · замовлення ${order.id.slice(0, 8)}`,
    });
    return NextResponse.json({ orderId: order.id, ...pay });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 409 }
    );
  }
}
