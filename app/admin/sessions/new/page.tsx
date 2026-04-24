import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';
import { NewSessionForm } from './NewSessionForm';

export default async function NewSessionPage() {
  await requireAdmin();
  const [movies, halls] = await Promise.all([
    prisma.movie.findMany({ select: { id: true, title: true } }),
    prisma.hall.findMany({
      select: {
        id: true,
        name: true,
        cinema: { select: { city: true } },
      },
    }),
  ]);
  return <NewSessionForm movies={movies} halls={halls} />;
}
