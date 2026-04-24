'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type M = {
  id: string;
  title: string;
  durationMin: number;
  posterUrl?: string | null;
  description?: string | null;
  isPublished: boolean;
};

export function EditForm({ movie }: { movie: M }) {
  const r = useRouter();
  const [data, setData] = useState(movie);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/admin/movies/${movie.id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) r.push('/admin/movies');
  }
  return (
    <form onSubmit={save} className="card max-w-lg space-y-3">
      <h1 className="text-xl font-bold">Редагувати</h1>
      <input
        className="w-full bg-neutral-800 rounded p-2"
        value={data.title}
        onChange={(e) => setData({ ...data, title: e.target.value })}
      />
      <input
        type="number"
        className="w-full bg-neutral-800 rounded p-2"
        value={data.durationMin}
        onChange={(e) =>
          setData({ ...data, durationMin: Number(e.target.value) })
        }
      />
      <input
        className="w-full bg-neutral-800 rounded p-2"
        value={data.posterUrl ?? ''}
        onChange={(e) => setData({ ...data, posterUrl: e.target.value })}
      />
      <textarea
        className="w-full bg-neutral-800 rounded p-2"
        value={data.description ?? ''}
        onChange={(e) => setData({ ...data, description: e.target.value })}
      />
      <label className="flex gap-2 items-center">
        <input
          type="checkbox"
          checked={data.isPublished}
          onChange={(e) => setData({ ...data, isPublished: e.target.checked })}
        />
        Опубліковано
      </label>
      <button className="btn-brand">Зберегти</button>
    </form>
  );
}
