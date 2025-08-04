'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DefaultPage() {
  const router = useRouter();

  useEffect(() => {
    // Перенаправляем на страницу логина
    router.replace('/login');
  }, [router]);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
      }}
    >
      <h2>Добро пожаловать в Bazar Map</h2>
      <p>Перенаправление на страницу входа...</p>
    </div>
  );
}
