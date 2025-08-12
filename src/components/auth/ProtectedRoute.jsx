'use client';

import { useEffect, useState } from 'react';

import { Loader } from '@/components/ui/spinner/Loader';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';
import { usePathname, useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { token, isAuth } = useSelector(state => state.auth);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Даём время для инициализации Redux persist
    const timer = setTimeout(() => {
      setLoading(false);

      // После загрузки проверяем маршруты
      const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));
      const isAuthPage = AUTH_ROUTES.some(route => pathname.startsWith(route));
      const isAuthenticated = Boolean(token && isAuth);

      if (!isAuthenticated && !isPublic) {
        router.replace('/login');
      } else if (isAuthenticated && isAuthPage) {
        router.replace('/');
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [pathname, router, token, isAuth]); // ✅ Объединили зависимости

  if (loading) {
    return <Loader />;
  }

  return children;
}
