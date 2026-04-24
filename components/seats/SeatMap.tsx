'use client';
import { useEffect, useMemo, useState } from 'react';

type Seat = {
  id: string;
  row: number;
  col: number;
  kind: 'standard' | 'vip' | 'love';
  status: 'free' | 'held' | 'sold';
};

type SeatsResponse = {
  seats: Seat[];
  session: {
    id: string;
    startsAt: string;
    basePriceUah: number;
    vipPriceUah: number;
    lovePriceUah: number;
    hall: { id: string; name: string; rows: number; cols: number };
  };
};

export function SeatMap({ sessionId }: { sessionId: string }) {
  const [data, setData] = useState<SeatsResponse | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = () =>
      fetch(`/api/sessions/${sessionId}/seats`)
        .then((r) => r.json())
        .then(setData);
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [sessionId]);

  const total = useMemo(() => {
    if (!data) return 0;
    return selected.reduce((acc, id) => {
      const s = data.seats.find((x) => x.id === id);
      if (!s) return acc;
      return (
        acc +
        (s.kind === 'vip'
          ? data.session.vipPriceUah
          : s.kind === 'love'
            ? data.session.lovePriceUah
            : data.session.basePriceUah)
      );
    }, 0);
  }, [selected, data]);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const hold = await fetch('/api/holds', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId, seatIds: selected }),
      }).then((r) => r.json());
      if (hold.error) throw new Error(hold.error);
      const checkout = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          holdIds: hold.holds.map((h: { id: string }) => h.id),
        }),
      }).then((r) => r.json());
      if (checkout.error) throw new Error(checkout.error);
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = checkout.action_url;
      for (const [k, v] of Object.entries({
        data: checkout.data,
        signature: checkout.signature,
      })) {
        const i = document.createElement('input');
        i.name = k;
        i.value = String(v);
        form.appendChild(i);
      }
      document.body.appendChild(form);
      form.submit();
    } catch (e) {
      setError((e as Error).message || 'error');
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <div>Завантаження…</div>;
  const rows = data.session.hall.rows;
  const cols = data.session.hall.cols;
  const grid: Seat[][] = Array.from({ length: rows }, (_, r) =>
    Array.from(
      { length: cols },
      (_, c) => data.seats.find((s) => s.row === r + 1 && s.col === c + 1)!
    ).filter(Boolean)
  );
  return (
    <div className="space-y-4">
      <div className="mx-auto w-full max-w-xl text-center text-sm text-neutral-400">
        ЕКРАН
      </div>
      <div className="flex flex-col items-center gap-1">
        {grid.map((row, ri) => (
          <div key={ri} className="flex gap-1">
            {row.map((seat) => {
              const chosen = selected.includes(seat.id);
              const base =
                seat.status === 'sold'
                  ? 'bg-neutral-700 cursor-not-allowed'
                  : seat.status === 'held'
                    ? 'bg-yellow-700 cursor-not-allowed'
                    : chosen
                      ? 'bg-rose-600'
                      : seat.kind === 'vip'
                        ? 'bg-amber-500'
                        : seat.kind === 'love'
                          ? 'bg-pink-500'
                          : 'bg-neutral-500';
              return (
                <button
                  key={seat.id}
                  disabled={seat.status !== 'free'}
                  onClick={() =>
                    setSelected((p) =>
                      p.includes(seat.id)
                        ? p.filter((x) => x !== seat.id)
                        : [...p, seat.id]
                    )
                  }
                  className={`w-7 h-7 rounded ${base}`}
                  title={`R${seat.row}·C${seat.col} (${seat.kind})`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div>
          Разом: <b>{total} грн</b>
        </div>
        <button
          onClick={pay}
          disabled={!selected.length || busy}
          className="btn-brand"
        >
          Оплатити
        </button>
      </div>
      {error && <div className="text-rose-400">{error}</div>}
    </div>
  );
}
