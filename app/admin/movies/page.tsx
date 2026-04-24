import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function AdminMovies() {
  const movies = await prisma.movie.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Фільми</h1>
        <Link href="/admin/movies/new" className="btn-brand">
          + Новий
        </Link>
      </div>
      <ul className="divide-y divide-neutral-800">
        {movies.map((m) => (
          <li key={m.id} className="py-2 flex justify-between">
            <span>{m.title}</span>
            <Link
              href={`/admin/movies/${m.id}/edit`}
              className="text-rose-400 text-sm"
            >
              Редагувати
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
