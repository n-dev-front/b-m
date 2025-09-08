'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { Loader } from '@/components/ui/spinner/Loader';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';
import { usePathname, useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';

function matchesRoutePrefix(pathname, route) {
  // Совпадение полного пути или префикса с границей сегмента
  return pathname === route || pathname.startsWith(route + '/');
}

export default function ProtectedRoute({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { token, isAuth } = useSelector(state => state.auth);
  const [loading, setLoading] = useState(true);

  // Чтобы не вызывать router.replace многократно на одном и том же состоянии
  const hasRedirectedRef = useRef(false);
  // Кэш последнего состояния условий, чтобы не делать ничего лишнего между рендерами
  const lastGuardKeyRef = useRef('');

  // Используем layout-эффект, чтобы убрать возможный "флэш" защищённого контента до редиректа.
  // Это безопасно, т.к. компонент клиентский.
  useLayoutEffect(() => {
    const isPublic = PUBLIC_ROUTES.some(route => matchesRoutePrefix(pathname, route));
    const isAuthPage = AUTH_ROUTES.some(route => matchesRoutePrefix(pathname, route));
    const isAuthenticated = Boolean(token && isAuth);

    // Сформируем ключ текущего состояния гардов, чтобы отфильтровать повторную работу эффекта
    const guardKey = `${pathname}|${isAuthenticated}|${isPublic}|${isAuthPage}`;
    if (lastGuardKeyRef.current === guardKey) {
      // Состояние не изменилось — не трогаем loading
      return;
    }
    lastGuardKeyRef.current = guardKey;

    // По умолчанию показываем лоадер, пока решаем — редиректить или рендерить
    setLoading(true);

    // 1) Неавторизован и пытается зайти на защищённый маршрут -> в /register
    if (!isAuthenticated && !isPublic) {
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        router.replace('/register', { scroll: false });
      }
      // Ждём навигацию — остаёмся в loading, НИЧЕГО не показываем
      return;
    }

    // 2) Авторизован и находится на страницах логина/регистрации -> на главную
    if (isAuthenticated && isAuthPage) {
      if (!hasRedirectedRef.current) {
        hasRedirectedRef.current = true;
        router.replace('/', { scroll: false });
      }
      // Ждём навигацию — остаёмся в loading
      return;
    }

    // 3) Разрешённый сценарий: можно рендерить контент
    hasRedirectedRef.current = false;
    setLoading(false);
  }, [pathname, router, token, isAuth]);

  if (loading) {
    return <Loader />;
  }

  return children;
}
