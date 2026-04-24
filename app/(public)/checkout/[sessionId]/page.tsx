import { prisma } from '@/lib/prisma';
import { SeatMap } from '@/components/seats/SeatMap';
import { notFound, redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export default async function CheckoutPage({
  params,
}: {
  params: { sessionId: string };
}) {
  const sb = supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect(`/auth/login?next=/checkout/${params.sessionId}`);

  const session = await prisma.session.findUnique({
    where: { id: params.sessionId },
    include: { movie: true, hall: { include: { cinema: true } } },
  });
  if (!session) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{session.movie.title}</h1>
      <p className="text-neutral-400">
        {new Date(session.startsAt).toLocaleString('uk-UA')} ·{' '}
        {session.hall.cinema.city} · {session.hall.name} · {session.format}
      </p>
      <SeatMap sessionId={session.id} />
    </div>
  );
}
