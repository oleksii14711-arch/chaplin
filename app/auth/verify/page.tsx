'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function VerifyPage() {
  const sb = supabaseBrowser();
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password });
    setMsg(error ? error.message : 'Пароль оновлено. Перейдіть до входу.');
  }
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto card space-y-3">
      <h1 className="text-xl font-bold">Новий пароль</h1>
      <input
        type="password"
        className="w-full bg-neutral-800 rounded p-2"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button className="btn-brand w-full">Зберегти</button>
      {msg && <div className="text-sm">{msg}</div>}
    </form>
  );
}
