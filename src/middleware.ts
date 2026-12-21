import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get('session_token')?.value;

  if (pathname === '/login' && sessionToken) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  const publicRoutes = [
    '/login',
    '/api/auth/login',
    '/api/auth/logout',
    '/api/auth/session',
    '/api/display/btw',
  ];

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Fast-fail mutating API calls without a cookie; route handlers verify session & role in DB
  const isMutating =
    request.method !== 'GET' &&
    request.method !== 'HEAD' &&
    request.method !== 'OPTIONS';

  if (
    (pathname.startsWith('/api/btw/') && isMutating) ||
    pathname.startsWith('/api/auth/create-admin')
  ) {
    if (!sessionToken) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 },
      );
    }
  }

  if (pathname.startsWith('/admin') && !sessionToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
