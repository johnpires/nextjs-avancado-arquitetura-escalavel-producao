import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = !!session;

  const isAuthRoute =
    nextUrl.pathname.startsWith('/login') ||
    nextUrl.pathname.startsWith('/register');

  const isDashboardRoute = nextUrl.pathname.startsWith('/dashboard');
  const isApiAuthRoute = nextUrl.pathname.startsWith('/api/auth');
  const isWebhookRoute = nextUrl.pathname.startsWith('/api/webhooks');

  // Permite webhooks sem autenticação
  if (isWebhookRoute || isApiAuthRoute) {
    return NextResponse.next();
  }

  // Redireciona usuário autenticado para fora das telas de auth
  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', nextUrl));
  }

  // Redireciona usuário não autenticado para login
  if (isDashboardRoute && !isLoggedIn) {
    const loginUrl = new URL('/login', nextUrl);
    loginUrl.searchParams.set('callbackUrl', nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
