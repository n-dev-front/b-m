'use client';
import { useEffect, useState } from 'react';

import { RingLoader } from 'react-spinners';

export function PersistLoader() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Автоматически скрываем лоадер через 1.5 секунды если persist не завершился
    const timer = setTimeout(() => {
      console.warn('PersistGate timeout - hiding loader');
      setShow(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!show) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        background: 'rgba(0,0,0,0.35)',
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        zIndex: 9999,
      }}
    >
      <RingLoader color="#d400ff" size={100} speedMultiplier={1.2} loading />
      <div style={{ marginTop: 12, color: '#fff', fontWeight: 700 }}>Загрузка…</div>
    </div>
  );
}
