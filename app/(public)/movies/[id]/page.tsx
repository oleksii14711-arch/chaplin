import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const m = await prisma.movie.findUnique({ where: { id: params.id } });
  if (!m) return {};
  return {
    title: m.title,
    description: m.description ?? undefined,
    openGraph: {
      title: m.title,
      images: m.posterUrl ? [m.posterUrl] : [],
    },
  };
}

export default async function MoviePage({
  params,
}: {
  params: { id: string };
}) {
  const movie = await prisma.movie.findUnique({
    where: { id: params.id },
    include: { genres: { include: { genre: true } } },
  });
  if (!movie) notFound();
  const sessions = await prisma.session.findMany({
    where: {
      movieId: movie.id,
      startsAt: { gte: new Date() },
      isCancelled: false,
    },
    include: { hall: { include: { cinema: true } } },
    orderBy: { startsAt: 'asc' },
  });
  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-1">
        <div className="aspect-[2/3] bg-neutral-800 rounded-2xl overflow-hidden">
          {movie.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={movie.posterUrl}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
          ) : null}
        </div>
      </div>
      <div className="md:col-span-2 space-y-4">
        <h1 className="text-3xl font-bold">{movie.title}</h1>
        <p className="text-neutral-400">
          {movie.durationMin} хв · рейтинг {String(movie.rating ?? '-')} ·{' '}
          {movie.ageRating ?? ''}
        </p>
        <p>{movie.description}</p>
        {movie.trailerUrl && (
          <div className="aspect-video">
            <iframe
              className="w-full h-full rounded-xl"
              src={movie.trailerUrl}
              allowFullScreen
            />
          </div>
        )}
        <h2 className="text-xl font-semibold mt-6">Сеанси</h2>
        <ul className="grid sm:grid-cols-2 gap-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="card flex items-center justify-between"
            >
              <div>
                <div>{new Date(s.startsAt).toLocaleString('uk-UA')}</div>
                <div className="text-sm text-neutral-400">
                  {s.hall.cinema.city} · {s.hall.name} · {s.format}
                </div>
              </div>
              <Link className="btn-brand" href={`/checkout/${s.id}`}>
                Обрати місця
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
