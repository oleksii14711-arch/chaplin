import Link from 'next/link';

export function Header() {
  return (
    <header className="border-b border-neutral-800">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-tight">
          CHAPLIN
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/city/dolyna">Долина</Link>
          <Link href="/city/morshyn">Моршин</Link>
          <Link href="/city/stryi">Стрий</Link>
          <Link href="/account">Кабінет</Link>
        </nav>
      </div>
    </header>
  );
}
