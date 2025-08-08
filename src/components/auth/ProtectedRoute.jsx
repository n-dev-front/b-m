'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/constants/routes';

import Loader from '../ui/spinner/Loader';

export default function ProtectedRoute({ children }) {
  const { token, isAuth, isLoading, role } = useSelector(state => state.auth);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const isPublic = PUBLIC_ROUTES.includes(pathname);
    const isAuthPage = AUTH_ROUTES.includes(pathname);

    // Проверяем и token, и isAuth
    const isAuthenticated = token && isAuth;

    if (!isAuthenticated && !isPublic) {
      router.replace('/login');
    } else if (isAuthenticated && isAuthPage) {
      router.replace('/');
    }
  }, [isLoading, pathname, router, token, isAuth]);

  if (isLoading) return <Loader />;

  return children;
}
