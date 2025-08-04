'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { useAuthInit } from '@/hooks/useAuthInit';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuth = useSelector(state => state.auth.isAuth);
  const [isLoading, setIsLoading] = useState(true);

  // Инициализируем аутентификацию
  useAuthInit();

  useEffect(() => {
    // Проверяем токен в localStorage
    const token = localStorage.getItem('token');

    // Если нет токена и пользователь не на публичных страницах
    if (
      !token &&
      pathname !== '/login' &&
      pathname !== '/register' &&
      pathname !== '/auth' &&
      pathname !== '/'
    ) {
      router.replace('/login');
    }
    // Если есть токен и пользователь на страницах авторизации
    else if (token && (pathname === '/login' || pathname === '/register' || pathname === '/auth')) {
      router.replace('/');
    }

    setIsLoading(false);
  }, [isAuth, pathname, router]);

  // Показываем загрузку пока проверяем аутентификацию
  if (isLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <p>Загрузка...</p>
      </div>
    );
  }

  return children;
}
