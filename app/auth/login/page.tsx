'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function LoginPage() {
  const sb = supabaseBrowser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) setErr(error.message);
    else window.location.href = '/account';
  }
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto card space-y-3">
      <h1 className="text-xl font-bold">Вхід</h1>
      <input
        className="w-full bg-neutral-800 rounded p-2"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        className="w-full bg-neutral-800 rounded p-2"
        placeholder="Пароль"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {err && <div className="text-rose-400 text-sm">{err}</div>}
      <button className="btn-brand w-full">Увійти</button>
      <div className="text-sm flex justify-between">
        <Link href="/auth/signup">Реєстрація</Link>
        <Link href="/auth/reset">Забули пароль?</Link>
      </div>
    </form>
  );
}
