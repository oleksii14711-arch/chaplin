import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { prisma } from '@/lib/prisma';
import {
  verifyLiqpaySignature,
  decodeLiqpayData,
} from '@/lib/liqpay/verify';
import { resend } from '@/lib/email/resend';
import { TicketEmail } from '@/lib/email/templates/ticket';
import { qrDataUrl } from '@/lib/qr';

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const data = String(form.get('data') ?? '');
  const signature = String(form.get('signature') ?? '');
  if (!data || !signature)
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  if (!verifyLiqpaySignature(data, signature))
    return NextResponse.json({ error: 'bad_signature' }, { status: 400 });

  const payload = decodeLiqpayData(data) as {
    order_id?: string;
    status?: string;
    payment_id?: string | number;
    amount?: number;
  };
  const externalId = String(payload.payment_id ?? payload.order_id ?? '');

  const existing = await prisma.webhookEvent.findUnique({
    where: { provider_externalId: { provider: 'liqpay', externalId } },
  });
  if (existing?.processedAt) return NextResponse.json({ ok: true });

  const event = existing
    ? await prisma.webhookEvent.update({
        where: { id: existing.id },
        data: { payload: payload as object },
      })
    : await prisma.webhookEvent.create({
        data: { provider: 'liqpay', externalId, payload: payload as object },
      });

  const order = await prisma.order.findUnique({
    where: { liqpayOrderId: String(payload.order_id) },
    include: {
      items: { include: { seat: true } },
      session: {
        include: { movie: true, hall: { include: { cinema: true } } },
      },
      user: true,
    },
  });
  if (!order) {
    await prisma.webhookEvent.update({
      where: { id: event.id },
      data: { processedAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  }

  const success =
    payload.status === 'success' || payload.status === 'sandbox';
  const failure = ['failure', 'error', 'reversed'].includes(
    payload.status ?? ''
  );

  if (success && order.status !== 'paid') {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'paid', paidAt: new Date() },
      });
      await tx.payment.create({
        data: {
          orderId: order.id,
          amountUah: order.totalUah,
          status: 'success',
          raw: payload as object,
        },
      });
      for (const it of order.items) {
        const code = crypto.randomBytes(6).toString('hex').toUpperCase();
        await tx.ticket.create({
          data: {
            orderId: order.id,
            seatId: it.seatId,
            code,
            qrPayload: `CHAPLIN|${order.id}|${it.seatId}|${code}`,
          },
        });
      }
      await tx.seatHold.deleteMany({ where: { orderId: order.id } });
    });
    try {
      const qr = await qrDataUrl(`CHAPLIN|${order.id}`);
      await resend.emails.send({
        from: process.env.RESEND_FROM || 'CHAPLIN <tickets@chaplin.ua>',
        to: order.user.email,
        subject: 'Ваш квиток CHAPLIN',
        react: TicketEmail({
          fullName: order.user.fullName,
          movieTitle: order.session.movie.title,
          cinema: order.session.hall.cinema.name,
          hall: order.session.hall.name,
          startsAt: new Date(order.session.startsAt).toLocaleString('uk-UA'),
          seats: order.items.map((i) => `R${i.seat.row}C${i.seat.col}`),
          orderId: order.id,
          qrDataUrl: qr,
        }),
      });
    } catch {
      // email failures ignored
    }
  } else if (failure && order.status === 'pending') {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'failed' },
    });
    await prisma.payment.create({
      data: {
        orderId: order.id,
        amountUah: order.totalUah,
        status: 'failure',
        raw: payload as object,
      },
    });
    await prisma.seatHold.deleteMany({ where: { orderId: order.id } });
  }

  await prisma.webhookEvent.update({
    where: { id: event.id },
    data: { processedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
