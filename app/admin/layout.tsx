import Link from 'next/link';
import { requireAdmin } from '@/lib/auth/guard';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div className="grid md:grid-cols-[220px_1fr] gap-6">
      <aside className="card h-fit">
        <div className="font-bold mb-2">Адмінка</div>
        <nav className="flex flex-col gap-2 text-sm">
          <Link href="/admin">Панель</Link>
          <Link href="/admin/movies">Фільми</Link>
          <Link href="/admin/halls">Зали</Link>
          <Link href="/admin/sessions">Сеанси</Link>
          <Link href="/admin/orders">Замовлення</Link>
        </nav>
      </aside>
      <section>{children}</section>
    </div>
  );
}
