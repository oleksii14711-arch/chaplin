import { prisma } from '@/lib/prisma';

export default async function AdminOrders() {
  const orders = await prisma.order.findMany({
    take: 100,
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      session: { include: { movie: true } },
    },
  });
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Замовлення</h1>
      <ul className="divide-y divide-neutral-800">
        {orders.map((o) => (
          <li key={o.id} className="py-2 flex justify-between">
            <div>
              <div>
                {o.user.email} · {o.session.movie.title}
              </div>
              <div className="text-xs text-neutral-400">
                {new Date(o.createdAt).toLocaleString('uk-UA')}
              </div>
            </div>
            <div className="text-sm">
              {o.status} · {o.totalUah} грн
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
