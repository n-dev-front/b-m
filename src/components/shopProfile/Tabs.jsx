'use client';

import React from 'react';

import styles from './shopProfile.module.scss';

export default function Tabs({ activeTab, setActiveTab }) {
  return (
    <div className={styles.tabsRow}>
      <button
        type="button"
        className={`${styles.tabPill} ${activeTab === 'products' ? styles.tabActive : ''}`}
        onClick={() => setActiveTab('products')}
      >
        Продукт
      </button>
      <button
        type="button"
        className={`${styles.tabPill} ${activeTab === 'subscribers' ? styles.tabActive : ''}`}
        onClick={() => setActiveTab('subscribers')}
      >
        Подписчики
      </button>
      <button
        type="button"
        className={`${styles.tabPill} ${activeTab === 'subscriptions' ? styles.tabActive : ''}`}
        onClick={() => setActiveTab('subscriptions')}
      >
        Подписки
      </button>
    </div>
  );
}
