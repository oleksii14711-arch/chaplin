import { prisma } from '@/lib/prisma';

export default async function AdminHome() {
  const [movies, sessions, orders, paid] = await Promise.all([
    prisma.movie.count(),
    prisma.session.count({ where: { startsAt: { gte: new Date() } } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'paid' } }),
  ]);
  return (
    <div className="grid sm:grid-cols-4 gap-4">
      <Stat label="Фільми" value={movies} />
      <Stat label="Майбутні сеанси" value={sessions} />
      <Stat label="Замовлення" value={orders} />
      <Stat label="Оплачено" value={paid} />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card">
      <div className="text-sm text-neutral-400">{label}</div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}
