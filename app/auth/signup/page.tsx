'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function SignupPage() {
  const sb = supabaseBrowser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await sb.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
    setMsg(error ? error.message : 'Перевірте email для підтвердження.');
  }
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto card space-y-3">
      <h1 className="text-xl font-bold">Реєстрація</h1>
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
      <button className="btn-brand w-full">Створити акаунт</button>
      {msg && <div className="text-sm text-neutral-300">{msg}</div>}
    </form>
  );
}
