import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await prisma.session.findUnique({
    where: { id: params.id },
    include: { hall: { include: { seats: true } } },
  });
  if (!session) return NextResponse.json({ error: 'not found' }, { status: 404 });

  const now = new Date();
  const [soldItems, activeHolds] = await Promise.all([
    prisma.orderItem.findMany({
      where: { order: { sessionId: session.id, status: 'paid' } },
      select: { seatId: true },
    }),
    prisma.seatHold.findMany({
      where: { sessionId: session.id, expiresAt: { gt: now } },
      select: { seatId: true },
    }),
  ]);
  const sold = new Set(soldItems.map((x) => x.seatId));
  const held = new Set(activeHolds.map((x) => x.seatId));
  const seats = session.hall.seats
    .sort((a, b) => (a.row - b.row) * 1000 + (a.col - b.col))
    .map((s) => ({
      id: s.id,
      row: s.row,
      col: s.col,
      kind: s.kind,
      status: sold.has(s.id) ? 'sold' : held.has(s.id) ? 'held' : 'free',
    }));

  return NextResponse.json({
    seats,
    session: {
      id: session.id,
      startsAt: session.startsAt,
      basePriceUah: session.basePriceUah,
      vipPriceUah: session.vipPriceUah,
      lovePriceUah: session.lovePriceUah,
      hall: {
        id: session.hall.id,
        name: session.hall.name,
        rows: session.hall.rows,
        cols: session.hall.cols,
      },
    },
  });
}
