import React from 'react';

import styles from './shopProfile.module.scss';

export default function Header({
  name,
  onToggleSubscribe,
  isLoading,
  isSubscribedByMe,
  isOwnProfile,
}) {
  return (
    <header className={styles.header}>
      <div className={styles.title}>{name || 'Магазин'}</div>
      {!isOwnProfile && (
        <button
          type="button"
          className={styles.subscribeBtn}
          onClick={onToggleSubscribe}
          disabled={isLoading}
        >
          {isLoading ? '...' : isSubscribedByMe ? 'Отписаться' : 'Подписаться'}
        </button>
      )}
    </header>
  );
}
