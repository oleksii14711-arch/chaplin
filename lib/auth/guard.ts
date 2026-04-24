import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { supabaseServer } from '@/lib/supabase/server';

export async function requireUser() {
  const sb = supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect('/auth/login');
  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser) redirect('/auth/login');
  return dbUser;
}

export async function requireAdmin() {
  const u = await requireUser();
  if (!['admin', 'manager'].includes(u.role)) redirect('/');
  return u;
}
