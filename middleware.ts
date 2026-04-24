import { NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(req: NextRequest) {
  const res = await updateSession(req);
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/account') || pathname.startsWith('/admin')) {
    const hasSession = req.cookies
      .getAll()
      .some((c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'));
    if (!hasSession) return NextResponse.redirect(new URL('/auth/login', req.url));
  }
  return res;
}

export const config = {
  matcher: ['/((?!_next|favicon.ico|api/liqpay/callback|api/cron).*)'],
};
