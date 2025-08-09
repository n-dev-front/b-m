// import { NextResponse } from 'next/server';

// export function middleware(request) {
//   // Поскольку мы используем localStorage, middleware не может его проверить
//   // Вся логика защиты маршрутов обрабатывается на клиенте в ProtectedRoute
//   return NextResponse.next();
// }

// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - api (API routes)
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      */
//     '/((?!api|_next/static|_next/image|favicon.ico).*)',
//   ],
// };

// middleware.js
import { NextResponse } from 'next/server';

import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';

export function middleware(req) {
  const token = req.cookies.get('token')?.value;
  const pathname = req.nextUrl.pathname;

  const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));
  const isAuthPage = AUTH_ROUTES.some(route => pathname.startsWith(route));

  if (!token && !isPublic) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/', req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon.ico).*)'], // защищаем все маршруты
};
