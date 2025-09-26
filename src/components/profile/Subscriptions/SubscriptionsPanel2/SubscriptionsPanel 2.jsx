'use client';

import { useCallback, useEffect, useState } from 'react';

import { useSubscriptions } from '@/hooks/useSubscriptions/useSubscriptions';

import styles from '../SubscriptionsPanel/SubscriptionsPanel.module.scss';

export default function SubscriptionsPanel({ userId }) {
  const {
    isLoading,
    error,
    subscribers,
    totalSubscribers,
    subscriptions,
    totalSubscriptions,
    loadSubscribers,
    loadSubscriptions,
  } = useSubscriptions();

  const [open, setOpen] = useState(null); // 'subs' | 'subsOf' | null

  useEffect(() => {
    if (!userId) return;
    // Ленивая загрузка: не грузим сразу списки
  }, [userId]);

  const openSubscribers = useCallback(() => {
    if (!userId) return;
    loadSubscribers({ userId, offset: 0, limit: 20 });
    setOpen('subs');
  }, [userId, loadSubscribers]);

  const openSubscriptions = useCallback(() => {
    if (!userId) return;
    loadSubscriptions({ userId, offset: 0, limit: 20 });
    setOpen('subsOf');
  }, [userId, loadSubscriptions]);

  const closeModal = useCallback(() => setOpen(null), []);

  return (
    <div className={styles.panel}>
      <button type="button" onClick={openSubscribers} className={styles.cardBtn}>
        <div className={styles.cardLabel}>Подписчики</div>
        <div className={styles.cardValue}>{totalSubscribers || 0}</div>
      </button>

      <button type="button" onClick={openSubscriptions} className={styles.cardBtn}>
        <div className={styles.cardLabel}>Подписки</div>
        <div className={styles.cardValue}>{totalSubscriptions || 0}</div>
      </button>

      {open && (
        /* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
        <div
          role="button"
          aria-label="Закрыть модал"
          onClick={closeModal}
          onKeyDown={e => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') closeModal();
          }}
          tabIndex={0}
          className={styles.overlay}
        >
          <div
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            onMouseDown={e => e.stopPropagation()}
            className={styles.modal}
          >
            <div className={styles.modalHeader}>
              <h3 style={{ margin: 0, fontSize: 16 }}>
                {open === 'subs' ? 'Подписчики' : 'Подписки'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className={styles.closeBtn}
                aria-label="Закрыть модал"
              >
                ✕
              </button>
            </div>

            {isLoading && <div style={{ padding: '16px 0' }}>Загрузка...</div>}
            {error && (
              <div style={{ padding: '16px 0', color: '#fca5a5' }}>Ошибка: {String(error)}</div>
            )}

            <ul className={styles.list}>
              {(open === 'subs' ? subscribers : subscriptions)?.map(u => (
                <li key={u.id} className={styles.listItem}>
                  <div className={styles.avatar} />
                  <div className={styles.name}>{u.name || 'Пользователь'}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        /* eslint-enable jsx-a11y/no-noninteractive-element-interactions */
      )}
    </div>
  );
}
