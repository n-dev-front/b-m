'use client';

import React from 'react';

import styles from './shopProfile.module.scss';

export default function Counters({
  productsCount = 0,
  totalSubscribers = 0,
  totalSubscriptions = 0,
}) {
  return (
    <div className={styles.counters}>
      <div className={styles.counter}>
        <div className={styles.counterValue}>{productsCount}</div>
        <div className={styles.counterLabel}>Товары</div>
      </div>
      <div className={styles.counter}>
        <div className={styles.counterValue}>{Number(totalSubscribers) || 0}</div>
        <div className={styles.counterLabel}>Подписчики</div>
      </div>
      <div className={styles.counter}>
        <div className={styles.counterValue}>{Number(totalSubscriptions) || 0}</div>
        <div className={styles.counterLabel}>Подписки</div>
      </div>
    </div>
  );
}
