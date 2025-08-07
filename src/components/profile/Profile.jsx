'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';

import Button from '@/components/ui/button/Button';
import { logout } from '@/store/registerSlice/registerSlice';

import styles from './Profile.module.scss';

export default function Profile() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { user, isAuth, isLoading, token } = useSelector(state => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Вы успешно вышли из аккаунта');
    router.push('/login');
  };

  useEffect(() => {
    // Проверяем аутентификацию только после загрузки состояния
    if (!isLoading && (!isAuth || !user)) {
      router.push('/login');
    }
  }, [isAuth, user, isLoading, router, token]);

  // Показываем загрузку пока состояние инициализируется
  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.profileCard}>
            <div className={styles.loading}>Загрузка...</div>
          </div>
        </div>
      </div>
    );
  }

  // Не рендерим ничего если пользователь не авторизован
  if (!isAuth || !user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.profileCard}>
          <div className={styles.avatar}>
            <div className={styles.avatarPlaceholder}>
              {user.name
                ? user.name.charAt(0).toUpperCase()
                : user.phone
                  ? user.phone.charAt(0)
                  : 'U'}
            </div>
          </div>

          <div className={styles.userInfo}>
            <h1 className={styles.name}>{user.name || 'Пользователь'}</h1>
            <p className={styles.phone}>{user.phone || 'Номер не указан'}</p>
          </div>

          <div className={styles.actions}>
            <Button
              onClick={handleLogout}
              variant="danger"
              size="large"
              className={styles.logoutButton}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Выйти из аккаунта
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
