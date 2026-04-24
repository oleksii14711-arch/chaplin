'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function ResetPage() {
  const sb = supabaseBrowser();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/verify`,
    });
    setMsg(error ? error.message : 'Надіслано лист для скидання паролю.');
  }
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto card space-y-3">
      <h1 className="text-xl font-bold">Скидання паролю</h1>
      <input
        className="w-full bg-neutral-800 rounded p-2"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button className="btn-brand w-full">Надіслати</button>
      {msg && <div className="text-sm">{msg}</div>}
    </form>
  );
}
