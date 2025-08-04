import { NextResponse } from 'next/server';

export function middleware(request) {
  // Поскольку мы используем localStorage, middleware не может его проверить
  // Вся логика защиты маршрутов обрабатывается на клиенте в ProtectedRoute
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
