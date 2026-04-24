import { prisma } from '@/lib/prisma';

export default async function AdminHalls() {
  const halls = await prisma.hall.findMany({
    include: { cinema: true, _count: { select: { seats: true } } },
  });
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Зали</h1>
      <ul className="divide-y divide-neutral-800">
        {halls.map((h) => (
          <li key={h.id} className="py-2 flex justify-between">
            <div>
              {h.cinema.city} — {h.name}
            </div>
            <div className="text-sm text-neutral-400">
              {h.rows}×{h.cols}, seats {h._count.seats}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
