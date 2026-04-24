'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Movie = { id: string; title: string };
type Hall = { id: string; name: string; cinema: { city: string } };

export function NewSessionForm({
  movies,
  halls,
}: {
  movies: Movie[];
  halls: Hall[];
}) {
  const r = useRouter();
  const [movieId, setMovie] = useState(movies[0]?.id ?? '');
  const [hallId, setHall] = useState(halls[0]?.id ?? '');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [base, setBase] = useState(120);
  const [vip, setVip] = useState(180);
  const [love, setLove] = useState(240);
  const [format, setFormat] = useState<'2D' | '3D' | 'IMAX'>('2D');
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/sessions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        movieId,
        hallId,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        basePriceUah: base,
        vipPriceUah: vip,
        lovePriceUah: love,
        format,
      }),
    });
    if (res.ok) r.push('/admin/sessions');
  }
  return (
    <form onSubmit={save} className="card max-w-lg space-y-3">
      <h1 className="text-xl font-bold">Новий сеанс</h1>
      <select
        className="w-full bg-neutral-800 rounded p-2"
        value={movieId}
        onChange={(e) => setMovie(e.target.value)}
      >
        {movies.map((m) => (
          <option key={m.id} value={m.id}>
            {m.title}
          </option>
        ))}
      </select>
      <select
        className="w-full bg-neutral-800 rounded p-2"
        value={hallId}
        onChange={(e) => setHall(e.target.value)}
      >
        {halls.map((h) => (
          <option key={h.id} value={h.id}>
            {h.cinema.city} · {h.name}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        className="w-full bg-neutral-800 rounded p-2"
        value={startsAt}
        onChange={(e) => setStartsAt(e.target.value)}
      />
      <input
        type="datetime-local"
        className="w-full bg-neutral-800 rounded p-2"
        value={endsAt}
        onChange={(e) => setEndsAt(e.target.value)}
      />
      <div className="grid grid-cols-3 gap-2">
        <input
          type="number"
          className="bg-neutral-800 rounded p-2"
          value={base}
          onChange={(e) => setBase(Number(e.target.value))}
        />
        <input
          type="number"
          className="bg-neutral-800 rounded p-2"
          value={vip}
          onChange={(e) => setVip(Number(e.target.value))}
        />
        <input
          type="number"
          className="bg-neutral-800 rounded p-2"
          value={love}
          onChange={(e) => setLove(Number(e.target.value))}
        />
      </div>
      <select
        className="w-full bg-neutral-800 rounded p-2"
        value={format}
        onChange={(e) => setFormat(e.target.value as '2D' | '3D' | 'IMAX')}
      >
        <option>2D</option>
        <option>3D</option>
        <option>IMAX</option>
      </select>
      <button className="btn-brand">Створити</button>
    </form>
  );
}
