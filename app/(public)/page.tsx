import { prisma } from '@/lib/prisma';
import { MovieCard } from '@/components/movies/MovieCard';
import { MovieFilters } from '@/components/movies/MovieFilters';

export const revalidate = 60;

export default async function HomePage({
  searchParams,
}: {
  searchParams: { city?: string; date?: string; genre?: string };
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(today.getTime() + 14 * 864e5);
  const dateStart = searchParams.date ? new Date(searchParams.date) : today;
  const dateEnd = searchParams.date
    ? new Date(new Date(searchParams.date).getTime() + 864e5)
    : end;

  const sessions = await prisma.session.findMany({
    where: {
      isCancelled: false,
      startsAt: { gte: dateStart, lte: dateEnd },
      ...(searchParams.city
        ? { hall: { cinema: { slug: searchParams.city } } }
        : {}),
      ...(searchParams.genre
        ? {
            movie: {
              genres: { some: { genre: { slug: searchParams.genre } } },
            },
          }
        : {}),
    },
    include: {
      movie: { include: { genres: { include: { genre: true } } } },
      hall: { include: { cinema: true } },
    },
    orderBy: { startsAt: 'asc' },
    take: 200,
  });

  const byMovie = new Map<string, typeof sessions>();
  for (const s of sessions) {
    const list = byMovie.get(s.movieId) ?? [];
    list.push(s);
    byMovie.set(s.movieId, list);
  }

  const [genres, cinemas] = await Promise.all([
    prisma.movieGenre.findMany(),
    prisma.cinema.findMany(),
  ]);

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-bold">Афіша CHAPLIN</h1>
        <p className="text-neutral-400">Долина · Моршин · Стрий</p>
      </section>
      <MovieFilters cinemas={cinemas} genres={genres} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...byMovie.entries()].map(([mid, list]) => (
          <MovieCard
            key={mid}
            movie={list[0].movie}
            sessionCount={list.length}
          />
        ))}
      </div>
    </div>
  );
}
