import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth/guard';
import { qrDataUrl } from '@/lib/qr';
import { notFound } from 'next/navigation';

export default async function OrderPage({
  params,
}: {
  params: { id: string };
}) {
  const u = await requireUser();
  const order = await prisma.order.findFirst({
    where: { id: params.id, userId: u.id },
    include: {
      items: { include: { seat: true } },
      tickets: true,
      session: { include: { movie: true, hall: { include: { cinema: true } } } },
    },
  });
  if (!order) notFound();
  const qrs = await Promise.all(order.tickets.map((t) => qrDataUrl(t.qrPayload)));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Замовлення {order.id.slice(0, 8)}</h1>
      <div>
        Фільм: <b>{order.session.movie.title}</b>
      </div>
      <div>Коли: {new Date(order.session.startsAt).toLocaleString('uk-UA')}</div>
      <div>
        Місце: {order.session.hall.cinema.name}, {order.session.hall.name}
      </div>
      <div>
        Статус: <b>{order.status}</b>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {order.tickets.map((t, i) => (
          <div key={t.id} className="card text-center">
            <div className="text-sm mb-2">Код: {t.code}</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrs[i]} alt="QR" className="mx-auto" />
          </div>
        ))}
      </div>
    </div>
  );
}
