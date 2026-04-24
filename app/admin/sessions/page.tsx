import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function AdminSessions() {
  const sessions = await prisma.session.findMany({
    take: 100,
    orderBy: { startsAt: 'desc' },
    include: { movie: true, hall: { include: { cinema: true } } },
  });
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Сеанси</h1>
        <Link href="/admin/sessions/new" className="btn-brand">
          + Новий
        </Link>
      </div>
      <ul className="divide-y divide-neutral-800">
        {sessions.map((s) => (
          <li key={s.id} className="py-2 flex justify-between">
            <span>
              {new Date(s.startsAt).toLocaleString('uk-UA')} · {s.movie.title} ·{' '}
              {s.hall.cinema.city}/{s.hall.name}
            </span>
            <span className="text-sm">
              {s.format} · {s.basePriceUah}/{s.vipPriceUah}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
