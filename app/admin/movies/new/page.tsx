'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewMoviePage() {
  const r = useRouter();
  const [title, setTitle] = useState('');
  const [durationMin, setDuration] = useState(100);
  const [posterUrl, setPosterUrl] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch('/api/admin/movies', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title, durationMin, posterUrl, description }),
    });
    setBusy(false);
    if (res.ok) r.push('/admin/movies');
  }
  return (
    <form onSubmit={save} className="card max-w-lg space-y-3">
      <h1 className="text-xl font-bold">Новий фільм</h1>
      <input
        className="w-full bg-neutral-800 rounded p-2"
        placeholder="Назва"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        type="number"
        className="w-full bg-neutral-800 rounded p-2"
        value={durationMin}
        onChange={(e) => setDuration(Number(e.target.value))}
      />
      <input
        className="w-full bg-neutral-800 rounded p-2"
        placeholder="Poster URL"
        value={posterUrl}
        onChange={(e) => setPosterUrl(e.target.value)}
      />
      <textarea
        className="w-full bg-neutral-800 rounded p-2"
        placeholder="Опис"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button className="btn-brand" disabled={busy}>
        Зберегти
      </button>
    </form>
  );
}
