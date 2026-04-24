import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';

export async function GET() {
  await requireAdmin();
  const orders = await prisma.order.findMany({
    take: 200,
    orderBy: { createdAt: 'desc' },
    include: { user: true, session: { include: { movie: true } } },
  });
  return NextResponse.json(orders);
}
