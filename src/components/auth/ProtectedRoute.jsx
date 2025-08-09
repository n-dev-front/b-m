'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';

import Loader from '../ui/spinner/Loader';

export default function ProtectedRoute({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { token, isAuth, isLoading } = useSelector(state => state.auth);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Если Redux уже загрузился, снимаем лоадер
    if (!isLoading) {
      setLoading(false);
    }
  }, [isLoading]);

  useEffect(() => {
    if (loading) return;

    const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));
    const isAuthPage = AUTH_ROUTES.some(route => pathname.startsWith(route));

    const isAuthenticated = Boolean(token && isAuth);

    if (!isAuthenticated && !isPublic) {
      router.replace('/login');
    } else if (isAuthenticated && isAuthPage) {
      router.replace('/');
    }
  }, [loading, token, isAuth, pathname, router]);

  if (loading) {
    return <Loader />;
  }

  return children;
}
