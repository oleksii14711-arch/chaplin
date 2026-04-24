import Link from 'next/link';
import { requireUser } from '@/lib/auth/guard';

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const u = await requireUser();
  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-6">
      <aside className="card h-fit">
        <div className="font-bold mb-2">{u.fullName || u.email}</div>
        <nav className="flex flex-col gap-2 text-sm">
          <Link href="/account">Профіль / Квитки</Link>
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  );
}
