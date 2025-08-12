'use client';
import { RingLoader } from 'react-spinners';

import styles from './ButtonSpinner.module.scss';

export function ButtonSpinner({ size = 16, color = '#ffffff' }) {
  return (
    <span className={styles.buttonSpinner}>
      <RingLoader color={color} size={size} speedMultiplier={1.5} loading />
    </span>
  );
}
