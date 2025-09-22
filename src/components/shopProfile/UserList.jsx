'use client';

import React, { useMemo } from 'react';

import styles from './shopProfile.module.scss';

function avatarGradientFromName(name) {
  const seed = String(name || 'U');
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  const colors = [
    'linear-gradient(135deg,#667eea,#764ba2)',
    'linear-gradient(135deg,#f093fb,#f5576c)',
    'linear-gradient(135deg,#4facfe,#00f2fe)',
    'linear-gradient(135deg,#43e97b,#38f9d7)',
    'linear-gradient(135deg,#fa709a,#fee140)',
  ];
  return colors[Math.abs(hash) % colors.length];
}

export default function UserList({ list = [], loading = false, emptyText = 'Пусто' }) {
  const content = useMemo(() => {
    if (loading) return <div className={styles.loadingBox}>Загрузка...</div>;
    if (!Array.isArray(list) || list.length === 0) {
      return <div className={styles.emptyBox}>{emptyText}</div>;
    }

    return (
      <div className={styles.userList}>
        {list.map(u => {
          const avatar =
            u.profilePhoto || u.avatar || u.profilePicture || u.photo || u.image || u.avatarUrl;
          const name = u.name || u.username || u.fullName || 'Пользователь';
          const email = u.email || u.emailAddress || '';

          return (
            <div key={u.id} className={styles.userCard}>
              <div className={styles.userAvatar}>
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatar}
                    alt={name}
                    onError={e => {
                      e.currentTarget.style.display = 'none';
                      const placeholder = e.currentTarget.nextElementSibling;
                      if (placeholder) placeholder.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={styles.avatarPlaceholder}
                  style={{
                    display: avatar ? 'none' : 'flex',
                    background: avatarGradientFromName(name),
                  }}
                >
                  {name.charAt(0).toUpperCase()}
                </div>
              </div>

              <div className={styles.userInfo}>
                <div className={styles.userName}>{name}</div>
                {email ? <div className={styles.userEmail}>{email}</div> : null}
              </div>
            </div>
          );
        })}
      </div>
    );
  }, [list, loading, emptyText]);

  return <div className={styles.tabContent}>{content}</div>;
}
