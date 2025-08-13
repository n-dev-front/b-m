'use client';
import { RingLoader } from 'react-spinners';

import styles from './Loader.module.scss';

export function Loader() {
  return (
    <div className={styles.container}>
      <RingLoader color="#d400ff" size={100} speedMultiplier={1.2} loading />
      <span style={{ marginTop: 12, color: '#fff', fontWeight: 700 }}>Загрузка…</span>
    </div>
  );
}
