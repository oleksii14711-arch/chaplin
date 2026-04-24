'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

type Cinema = { id: string; slug: string; city: string };
type Genre = { id: string; slug: string; name: string };

export function MovieFilters({
  cinemas,
  genres,
}: {
  cinemas: Cinema[];
  genres: Genre[];
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const path = usePathname();
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.push(`${path}?${p.toString()}`);
  };
  return (
    <div className="flex gap-2 flex-wrap">
      <select
        className="bg-neutral-900 rounded-xl px-3 py-2"
        defaultValue={sp.get('city') ?? ''}
        onChange={(e) => set('city', e.target.value)}
      >
        <option value="">Усі міста</option>
        {cinemas.map((c) => (
          <option key={c.id} value={c.slug}>
            {c.city}
          </option>
        ))}
      </select>
      <select
        className="bg-neutral-900 rounded-xl px-3 py-2"
        defaultValue={sp.get('genre') ?? ''}
        onChange={(e) => set('genre', e.target.value)}
      >
        <option value="">Усі жанри</option>
        {genres.map((g) => (
          <option key={g.id} value={g.slug}>
            {g.name}
          </option>
        ))}
      </select>
      <input
        type="date"
        className="bg-neutral-900 rounded-xl px-3 py-2"
        defaultValue={sp.get('date') ?? ''}
        onChange={(e) => set('date', e.target.value)}
      />
    </div>
  );
}
