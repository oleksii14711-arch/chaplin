import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth/guard';

export default async function AccountPage() {
  const u = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: u.id },
    include: {
      session: { include: { movie: true, hall: { include: { cinema: true } } } },
      items: true,
      tickets: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Мої квитки</h1>
      <ul className="space-y-2">
        {orders.map((o) => (
          <li key={o.id} className="card flex items-center justify-between">
            <div>
              <div className="font-medium">{o.session.movie.title}</div>
              <div className="text-sm text-neutral-400">
                {new Date(o.session.startsAt).toLocaleString('uk-UA')} ·{' '}
                {o.session.hall.cinema.city}
              </div>
              <div className="text-sm">
                Статус: <b>{o.status}</b> · {o.totalUah} грн
              </div>
            </div>
            <Link className="btn-brand" href={`/account/orders/${o.id}`}>
              Деталі
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
