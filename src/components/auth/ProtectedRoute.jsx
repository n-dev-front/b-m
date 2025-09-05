'use client';

import { useEffect, useState, useRef } from 'react';

import { Loader } from '@/components/ui/spinner/Loader';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';
import { usePathname, useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);
  const redirectTimeout = useRef(null);

  const { token, isAuth } = useSelector(state => state.auth);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Очищаем предыдущий таймаут
    if (redirectTimeout.current) {
      clearTimeout(redirectTimeout.current);
    }

    // Проверяем маршруты сразу, без задержки
    const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));
    const isAuthPage = AUTH_ROUTES.some(route => pathname.startsWith(route));
    const isAuthenticated = Boolean(token && isAuth);

    // Предотвращаем множественные редиректы
    if (hasRedirected.current) {
      setLoading(false);
      return;
    }

    // Если пользователь не аутентифицирован и находится на защищенной странице
    if (!isAuthenticated && !isPublic) {
      hasRedirected.current = true;
      redirectTimeout.current = setTimeout(() => {
        // Перенаправляем на регистрацию вместо логина
        router.replace('/register', { scroll: false });
      }, 100);
    }
    // Если пользователь аутентифицирован и находится на странице авторизации
    else if (isAuthenticated && isAuthPage) {
      hasRedirected.current = true;
      redirectTimeout.current = setTimeout(() => {
        router.replace('/', { scroll: false });
      }, 100);
    }
    // Если пользователь не аутентифицирован и находится на странице авторизации,
    // не делаем редирект - позволяем ему остаться на странице входа
    else if (!isAuthenticated && isAuthPage) {
      // Ничего не делаем - пользователь может остаться на странице входа
    }

    // Устанавливаем loading в false только после проверки всех условий
    setLoading(false);
  }, [pathname, router, token, isAuth]);

  // Сбрасываем флаг редиректа при изменении pathname
  useEffect(() => {
    hasRedirected.current = false;
  }, [pathname]);

  // Очищаем таймаут при размонтировании
  useEffect(() => {
    return () => {
      if (redirectTimeout.current) {
        clearTimeout(redirectTimeout.current);
      }
    };
  }, []);

  // Показываем лоадер только если еще загружаемся
  if (loading) {
    return <Loader />;
  }

  return children;
}
