import Link from 'next/link';

type Movie = {
  id: string;
  title: string;
  posterUrl: string | null;
  durationMin: number;
};

export function MovieCard({
  movie,
  sessionCount,
}: {
  movie: Movie;
  sessionCount: number;
}) {
  return (
    <Link
      href={`/movies/${movie.id}`}
      className="card hover:ring-1 hover:ring-rose-600 transition"
    >
      <div className="aspect-[2/3] w-full bg-neutral-800 rounded-xl overflow-hidden">
        {movie.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        ) : null}
      </div>
      <div className="mt-3">
        <div className="font-semibold">{movie.title}</div>
        <div className="text-sm text-neutral-400">
          {movie.durationMin} хв · {sessionCount} сеансів
        </div>
      </div>
    </Link>
  );
}
