'use client';

import Skeleton from 'react-loading-skeleton';

import 'react-loading-skeleton/dist/skeleton.css';
import styles from './Loader.module.scss';

export default function Loader({ size = 'medium', color = 'primary', type = 'spinner' }) {
  if (type === 'skeleton') {
    return <Skeleton className={styles.skeleton} />;
  }

  if (type === 'overlay') {
    return (
      <div className={styles.overlay}>
        <div className={`${styles.spinner} ${styles[size]} ${styles[color]}`}>
          <div className={styles.bounce1}></div>
          <div className={styles.bounce2}></div>
          <div className={styles.bounce3}></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.spinner} ${styles[size]} ${styles[color]}`}>
      <div className={styles.bounce1}></div>
      <div className={styles.bounce2}></div>
      <div className={styles.bounce3}></div>
    </div>
  );
}
