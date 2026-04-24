import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function CityPage({
  params,
}: {
  params: { slug: string };
}) {
  const cinema = await prisma.cinema.findUnique({
    where: { slug: params.slug },
  });
  if (!cinema) notFound();
  const now = new Date();
  const sessions = await prisma.session.findMany({
    where: {
      hall: { cinemaId: cinema.id },
      startsAt: { gte: now },
      isCancelled: false,
    },
    include: { movie: true, hall: true },
    orderBy: { startsAt: 'asc' },
    take: 100,
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">
        {cinema.name} — {cinema.city}
      </h1>
      <p className="text-neutral-400">{cinema.address}</p>
      <ul className="divide-y divide-neutral-800">
        {sessions.map((s) => (
          <li key={s.id} className="py-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{s.movie.title}</div>
              <div className="text-sm text-neutral-400">
                {new Date(s.startsAt).toLocaleString('uk-UA')} · {s.hall.name} ·{' '}
                {s.format}
              </div>
            </div>
            <Link className="btn-brand" href={`/checkout/${s.id}`}>
              Квитки
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
