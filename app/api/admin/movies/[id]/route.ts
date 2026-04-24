import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';
import { MovieSchema } from '@/lib/zod/schemas';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await requireAdmin();
  const parse = MovieSchema.partial().safeParse(
    await req.json().catch(() => null)
  );
  if (!parse.success)
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { genreIds, releaseDate, ...rest } = parse.data;
  const movie = await prisma.movie.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(releaseDate !== undefined
        ? { releaseDate: releaseDate ? new Date(releaseDate) : null }
        : {}),
    },
  });
  if (genreIds) {
    await prisma.movieToGenre.deleteMany({ where: { movieId: params.id } });
    if (genreIds.length)
      await prisma.movieToGenre.createMany({
        data: genreIds.map((g) => ({ movieId: params.id, genreId: g })),
      });
  }
  return NextResponse.json(movie);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await requireAdmin();
  await prisma.movie.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
