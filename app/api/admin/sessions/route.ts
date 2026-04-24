import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';
import { SessionSchema } from '@/lib/zod/schemas';

export async function POST(req: NextRequest) {
  await requireAdmin();
  const parse = SessionSchema.safeParse(await req.json().catch(() => null));
  if (!parse.success)
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const s = await prisma.session.create({
    data: {
      ...parse.data,
      startsAt: new Date(parse.data.startsAt),
      endsAt: new Date(parse.data.endsAt),
    },
  });
  return NextResponse.json(s);
}
