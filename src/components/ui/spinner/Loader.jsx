'use client';
import { RingLoader } from 'react-spinners';

export function Loader() {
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
      <div style={{ marginTop: 1, color: '#fff', fontWeight: 700 }}>Загрузка…</div>
    </div>
  );
}
