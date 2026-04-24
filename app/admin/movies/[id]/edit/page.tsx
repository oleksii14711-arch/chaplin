import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';
import { notFound } from 'next/navigation';
import { EditForm } from './EditForm';

export default async function EditMoviePage({
  params,
}: {
  params: { id: string };
}) {
  await requireAdmin();
  const movie = await prisma.movie.findUnique({ where: { id: params.id } });
  if (!movie) notFound();
  return <EditForm movie={JSON.parse(JSON.stringify(movie))} />;
}
