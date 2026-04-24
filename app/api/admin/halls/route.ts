import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';
import { HallSchema } from '@/lib/zod/schemas';

export async function POST(req: NextRequest) {
  await requireAdmin();
  const parse = HallSchema.safeParse(await req.json().catch(() => null));
  if (!parse.success)
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const hall = await prisma.hall.create({ data: parse.data });
  const seats: {
    hallId: string;
    row: number;
    col: number;
    kind: string;
  }[] = [];
  for (let r = 1; r <= hall.rows; r++) {
    for (let c = 1; c <= hall.cols; c++) {
      seats.push({
        hallId: hall.id,
        row: r,
        col: c,
        kind:
          r === hall.rows ? 'love' : r >= hall.rows - 2 ? 'vip' : 'standard',
      });
    }
  }
  await prisma.hallSeat.createMany({ data: seats });
  return NextResponse.json(hall);
}
