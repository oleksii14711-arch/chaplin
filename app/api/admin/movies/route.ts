import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth/guard';
import { MovieSchema } from '@/lib/zod/schemas';

export async function POST(req: NextRequest) {
  await requireAdmin();
  const parse = MovieSchema.safeParse(await req.json().catch(() => null));
  if (!parse.success)
    return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { genreIds, releaseDate, ...rest } = parse.data;
  const movie = await prisma.movie.create({
    data: {
      ...rest,
      releaseDate: releaseDate ? new Date(releaseDate) : null,
      genres: genreIds
        ? { create: genreIds.map((g) => ({ genreId: g })) }
        : undefined,
    },
  });
  return NextResponse.json(movie);
}
