import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://chaplin.ua';
  const [movies, cinemas] = await Promise.all([
    prisma.movie.findMany({
      where: { isPublished: true },
      select: { id: true, createdAt: true },
    }),
    prisma.cinema.findMany({ select: { slug: true, createdAt: true } }),
  ]);
  return [
    { url: base, lastModified: new Date() },
    ...cinemas.map((c) => ({
      url: `${base}/city/${c.slug}`,
      lastModified: c.createdAt,
    })),
    ...movies.map((m) => ({
      url: `${base}/movies/${m.id}`,
      lastModified: m.createdAt,
    })),
  ];
}
