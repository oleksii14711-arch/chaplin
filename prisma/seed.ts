import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();
const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function ensureUser(
  email: string,
  password: string,
  role: 'admin' | 'user',
  fullName: string
) {
  const { data: list } = await admin.auth.admin.listUsers();
  let user = list.users.find((u) => u.email === email);
  if (!user) {
    const { data } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    user = data.user!;
  }
  await prisma.user.upsert({
    where: { id: user!.id },
    update: { role, fullName, email },
    create: { id: user!.id, email, role, fullName },
  });
  return user!;
}

async function main() {
  await ensureUser('admin@chaplin.ua', 'ChaplinAdmin!23', 'admin', 'Demo Admin');
  await ensureUser('user@chaplin.ua', 'ChaplinUser!23', 'user', 'Demo User');

  const cinemas = [
    {
      slug: 'dolyna',
      city: 'Долина',
      name: 'CHAPLIN Долина',
      address: 'вул. Шевченка, 1, Долина',
    },
    {
      slug: 'morshyn',
      city: 'Моршин',
      name: 'CHAPLIN Моршин',
      address: 'вул. Курортна, 10, Моршин',
    },
    {
      slug: 'stryi',
      city: 'Стрий',
      name: 'CHAPLIN Стрий',
      address: 'вул. Шевченка, 22, Стрий',
    },
  ];
  for (const c of cinemas) {
    const cin = await prisma.cinema.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    const existingHall = await prisma.hall.findFirst({
      where: { cinemaId: cin.id },
    });
    const hall =
      existingHall ??
      (await prisma.hall.create({
        data: { cinemaId: cin.id, name: 'Зал 1', rows: 8, cols: 10 },
      }));
    const seatCount = await prisma.hallSeat.count({ where: { hallId: hall.id } });
    if (!seatCount) {
      const seats: { hallId: string; row: number; col: number; kind: string }[] = [];
      for (let r = 1; r <= hall.rows; r++) {
        for (let col = 1; col <= hall.cols; col++) {
          seats.push({
            hallId: hall.id,
            row: r,
            col,
            kind: r === hall.rows ? 'love' : r >= hall.rows - 2 ? 'vip' : 'standard',
          });
        }
      }
      await prisma.hallSeat.createMany({ data: seats });
    }
  }

  const genres = [
    { slug: 'drama', name: 'Драма' },
    { slug: 'comedy', name: 'Комедія' },
    { slug: 'action', name: 'Екшн' },
    { slug: 'family', name: 'Сімейний' },
    { slug: 'thriller', name: 'Трилер' },
  ];
  for (const g of genres) {
    await prisma.movieGenre.upsert({ where: { slug: g.slug }, update: g, create: g });
  }

  const movies = [
    {
      title: 'Тіні забутих предків',
      durationMin: 97,
      description: 'Українська класика.',
      posterUrl: 'https://picsum.photos/seed/m1/600/900',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      rating: 8.2,
    },
    {
      title: 'Карпатське літо',
      durationMin: 110,
      description: 'Драмеді про Прикарпаття.',
      posterUrl: 'https://picsum.photos/seed/m2/600/900',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      rating: 7.5,
    },
    {
      title: 'Останній бій',
      durationMin: 128,
      description: 'Військова драма.',
      posterUrl: 'https://picsum.photos/seed/m3/600/900',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      rating: 8.0,
    },
    {
      title: 'Кішки-мишки',
      durationMin: 95,
      description: 'Родинна комедія.',
      posterUrl: 'https://picsum.photos/seed/m4/600/900',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      rating: 6.9,
    },
    {
      title: 'Нічний експрес',
      durationMin: 118,
      description: 'Трилер у поїзді Львів-Стрий.',
      posterUrl: 'https://picsum.photos/seed/m5/600/900',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      rating: 7.1,
    },
  ];
  const created = [];
  for (const m of movies) {
    const ex = await prisma.movie.findFirst({ where: { title: m.title } });
    created.push(ex ?? (await prisma.movie.create({ data: m })));
  }

  const halls = await prisma.hall.findMany();
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let day = 0; day < 3; day++) {
    for (const hall of halls) {
      for (let i = 0; i < created.length; i++) {
        const starts = new Date(
          base.getTime() + day * 864e5 + (10 + i * 2) * 3600e3
        );
        const ends = new Date(starts.getTime() + created[i].durationMin * 60e3);
        const exists = await prisma.session.findFirst({
          where: { hallId: hall.id, startsAt: starts },
        });
        if (exists) continue;
        await prisma.session.create({
          data: {
            movieId: created[i].id,
            hallId: hall.id,
            startsAt: starts,
            endsAt: ends,
            basePriceUah: 120,
            vipPriceUah: 180,
            lovePriceUah: 240,
            format: i % 2 ? '3D' : '2D',
          },
        });
      }
    }
  }
  // eslint-disable-next-line no-console
  console.log('Seed done.');
}

main().finally(() => prisma.$disconnect());
