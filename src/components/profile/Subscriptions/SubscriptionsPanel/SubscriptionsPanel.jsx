'use client';

import { useCallback, useEffect, useState } from 'react';

import { useSubscriptions } from '@/hooks/useSubscriptions/useSubscriptions';

import styles from './SubscriptionsPanel.module.scss';

export default function SubscriptionsPanel({
  userId,
  display = 'modal',
  onShowSubscribers,
  onShowSubscriptions,
}) {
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
  }, [userId]);

  const openSubscribers = useCallback(() => {
    if (!userId) return;
    loadSubscribers({ userId, offset: 0, limit: 20 });
    if (display === 'modal') {
      setOpen('subs');
    } else if (typeof onShowSubscribers === 'function') {
      onShowSubscribers();
    }
  }, [userId, loadSubscribers, display, onShowSubscribers]);

  const openSubscriptions = useCallback(() => {
    if (!userId) return;
    loadSubscriptions({ userId, offset: 0, limit: 20 });
    if (display === 'modal') {
      setOpen('subsOf');
    } else if (typeof onShowSubscriptions === 'function') {
      onShowSubscriptions();
    }
  }, [userId, loadSubscriptions, display, onShowSubscriptions]);

  const closeModal = useCallback(() => setOpen(null), []);

  // Закрытие по Esc — глобально, чтобы не вешать на неинтерактивные элементы
  useEffect(() => {
    if (!open) return;
    const onKeyDown = e => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, closeModal]);

  return (
    <div className={styles.panel}>
      <button type="button" onClick={openSubscribers} className={styles.cardBtn}>
        <span className={styles.cardLabel}>Подписчики</span>
        <span className={styles.cardValue}>{totalSubscribers || 0}</span>
      </button>

      <button type="button" onClick={openSubscriptions} className={styles.cardBtn}>
        <span className={styles.cardLabel}>Подписки</span>
        <span className={styles.cardValue}>{totalSubscriptions || 0}</span>
      </button>

      {display === 'modal' && open && (
        <div className={styles.overlayWrapper}>
          {/* Кликаем только по самому оверлею, не по модалке */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Закрыть модальное окно"
            className={styles.overlay}
            onClick={e => {
              if (e.currentTarget === e.target) closeModal();
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                closeModal();
              }
            }}
          >
            <div
              className={styles.modal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="subsDialogTitle"
              // ВАЖНО: без onClick/onKeyDown здесь
            >
              <div className={styles.modalHeader}>
                <h3 id="subsDialogTitle" style={{ margin: 0, fontSize: 16 }}>
                  {open === 'subs' ? 'Подписчики' : 'Подписки'}
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className={styles.closeBtn}
                  aria-label="Закрыть"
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
        </div>
      )}
    </div>
  );
}
