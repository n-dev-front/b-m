'use client';

import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

export const ProtectedRoute = ({ children, redirectTo = '/login' }) => {
  const router = useRouter();

  // пример: достаём флаг авторизации из Redux (переделай под свой стор или контекст)
  const isAuth = useSelector(state => state.auth.isAuthenticated);

  useEffect(() => {
    if (!isAuth) router.replace(redirectTo);
  }, [isAuth, redirectTo, router]);

  // Пока не знаем, авторизован ли пользователь — можно вернуть null, скелетон или спиннер
  if (!isAuth) return null;

  return children;
};
