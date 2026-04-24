import { z } from 'zod';

export const HoldCreateSchema = z.object({
  sessionId: z.string().uuid(),
  seatIds: z.array(z.string().uuid()).min(1).max(10),
});

export const CheckoutSchema = z.object({
  sessionId: z.string().uuid(),
  holdIds: z.array(z.string().uuid()).min(1).max(10),
});

export const MovieSchema = z.object({
  title: z.string().min(1),
  originalTitle: z.string().optional(),
  description: z.string().optional(),
  posterUrl: z.string().url().optional(),
  trailerUrl: z.string().url().optional(),
  durationMin: z.number().int().positive(),
  rating: z.number().min(0).max(10).optional(),
  ageRating: z.string().optional(),
  releaseDate: z.string().optional(),
  isPublished: z.boolean().optional(),
  genreIds: z.array(z.string().uuid()).optional(),
});

export const SessionSchema = z.object({
  movieId: z.string().uuid(),
  hallId: z.string().uuid(),
  startsAt: z.string(),
  endsAt: z.string(),
  basePriceUah: z.number().int().nonnegative(),
  vipPriceUah: z.number().int().nonnegative(),
  lovePriceUah: z.number().int().nonnegative(),
  language: z.string().default('UA'),
  format: z.enum(['2D', '3D', 'IMAX']).default('2D'),
});

export const HallSchema = z.object({
  cinemaId: z.string().uuid(),
  name: z.string().min(1),
  rows: z.number().int().positive().max(50),
  cols: z.number().int().positive().max(50),
});
