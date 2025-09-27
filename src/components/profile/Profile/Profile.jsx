'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

import BecomeSellerModal from '@/components/seller/BecomeSellerModal/BecomeSellerModal';
import UserList from '@/components/shopProfile/UserList';
import { useSeller } from '@/hooks/useSeller/useSeller';
import { useSubscriptions } from '@/hooks/useSubscriptions/useSubscriptions';
import { logout } from '@/store/registerSlice/registerSlice';
import { getUserProfileThunk } from '@/store/thunks/authThunks';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  IoCallOutline,
  IoBagHandleOutline,
  IoHeartOutline,
  IoSettingsOutline,
  IoHelpCircleOutline,
  IoChevronForward,
  IoClose,
  IoStorefrontOutline,
} from 'react-icons/io5';
import { useSelector, useDispatch } from 'react-redux';

import { Loader } from '../../ui';
import SellerProfile from '../SellerProfile/SellerProfile';
import SubscriptionsPanel from '../Subscriptions/SubscriptionsPanel/SubscriptionsPanel';

import styles from './Profile.module.scss';

export default function Profile() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { profile: user, isLoading, error, link } = useSelector(state => state.userProfile);
  const { user: authUser, role, isAuth } = useSelector(state => state.auth);

  const userId = authUser?.id;

  // Управление отображением подписчиков/подписок
  const {
    isLoading: isSubsLoading,
    subscribers,
    subscriptions,
    loadSubscribers,
    loadSubscriptions,
  } = useSubscriptions();
  const [activeSubsTab, setActiveSubsTab] = useState(null); // 'subscribers' | 'subscriptions' | null
  const [isDesktop, setIsDesktop] = useState(false);

  // Определяем актуальную роль: используем роль из auth для новых пользователей
  const actualRole = role;
  console.log('Роли:', { authRole: role, userProfileRole: user?.role, actualRole, userId });

  // Используем seller hook
  const { becomeSellerState, becomeSeller: handleBecomeSeller } = useSeller();

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [becomeSellerModalOpen, setBecomeSellerModalOpen] = useState(false);

  const loadProfile = useCallback(
    async profileRole => {
      try {
        await dispatch(getUserProfileThunk({ role: profileRole, id: userId })).unwrap();
      } catch (error) {
        console.log('Ошибка загрузки профиля:', error);
      }
    },
    [dispatch, userId],
  );

  // Единый useEffect для всех операций
  useEffect(() => {
    if (!authUser || !userId || !role || role === 'guest') {
      return;
    }

    // Если профиль уже загружен и роль совпадает, не загружаем повторно
    if (user && user.role === role) {
      // Синхронизируем номер телефона из профиля в auth состояние (только один раз)
      if (user?.phone && authUser && !authUser.phone) {
        console.log('Синхронизируем номер телефона из профиля:', user.phone);
        dispatch({
          type: 'auth/updateUserPhone',
          payload: user.phone,
        });
      }
      return;
    }

    // Очищаем userProfile если роль изменилась
    if (user && user.role !== role) {
      console.log('Роль изменилась, очищаем userProfile:', { oldRole: user.role, newRole: role });
      dispatch({ type: 'userProfile/resetProfile' });
      return;
    }

    // Загружаем профиль
    if (!user) {
      loadProfile(role);
    }
  }, [dispatch, authUser, user, userId, role, loadProfile]);

  // Функции загрузки фото убраны - редактирование происходит в EditProfile

  const logoutFn = () => {
    dispatch(logout());
    // resetProfile теперь вызывается автоматически через middleware
    // Перенаправляем на регистрацию после выхода
    router.push('/register');
  };

  // Обработчик кнопки "Стать продавцом"
  const handleBecomeSellerClick = () => {
    setBecomeSellerModalOpen(true);
  };

  // Если пользователь не аутентифицирован, не показываем профиль
  if (!authUser || !isAuth) {
    return null;
  }

  // Если пользователь продавец, показываем специальный профиль продавца
  if (actualRole === 'seller') {
    return <SellerProfile />;
  }

  // Показываем loader только если загружаемся и нет данных
  if (isLoading && !user) {
    return <Loader />;
  }

  if (error) {
    return <div style={{ color: 'red', padding: 24 }}>Ошибка: {error}</div>;
  }

  const initials =
    (user?.name || 'U')
      .split(' ')
      .map(w => w?.[0]?.toUpperCase())
      .slice(0, 2)
      .join('') || 'U';

  console.log('Profile link:', user);
  return (
    <section className={styles.page}>
      {/* карточка пользователя */}
      <div className={styles.card}>
        <div className={styles.header}>
          {/* Аватар (div как кнопка) + кнопка-карандаш */}
          <div
            className={styles.avatarWrap}
            role="button"
            tabIndex={0}
            aria-label="Открыть фото профиля"
            onClick={() => setLightboxOpen(true)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLightboxOpen(true);
              }
            }}
          >
            {user?.profilePhoto ? (
              <Image
                className={styles.avatar}
                src={user.profilePhoto || link}
                alt={user?.name || 'Профиль'}
                width={80}
                height={80}
                priority
              />
            ) : (
              <div className={styles.avatarFallback}>{initials}</div>
            )}
            {/* Убираем карандаш - редактирование фото происходит в EditProfile */}
          </div>

          <div className={styles.meta}>
            <div className={styles.name}>{user?.name || authUser?.name || 'Пользователь'}</div>
            <div className={styles.sub}>
              <IoCallOutline size={16} />
              <span>{user?.phone || authUser?.phone || '+996'}</span>
            </div>
          </div>

          <Link href="/settings" className={styles.editBtn} prefetch={true}>
            Редактировать
          </Link>
        </div>
      </div>

      {/* разделы */}
      <SubscriptionsPanel
        userId={userId}
        display="inline"
        onShowSubscribers={() => {
          setActiveSubsTab('subscribers');
          loadSubscribers({ userId, offset: 0, limit: 20 });
        }}
        onShowSubscriptions={() => {
          setActiveSubsTab('subscriptions');
          loadSubscriptions({ userId, offset: 0, limit: 20 });
        }}
      />

      {activeSubsTab === 'subscribers' && (
        <UserList list={subscribers} loading={isSubsLoading} emptyText="Пока нет подписчиков" />
      )}
      {activeSubsTab === 'subscriptions' && (
        <UserList list={subscriptions} loading={isSubsLoading} emptyText="Пока нет подписок" />
      )}

      <nav className={styles.list}>
        <Link href="/orders" className={styles.item} prefetch={true}>
          <div className={styles.icon}>
            <IoBagHandleOutline size={20} />
          </div>
          <span>Мои заказы</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>

        <Link href="/favorites" className={styles.item} prefetch={true}>
          <div className={styles.icon}>
            <IoHeartOutline size={20} />
          </div>
          <span>Избранное</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>

        {/* Линия-разделитель и кнопка "Стать продавцом" - показываем только для buyer */}
        {actualRole === 'buyer' && (
          <>
            <div className={styles.separator} />
            <button
              onClick={handleBecomeSellerClick}
              className={`${styles.item} ${styles.becomeSellerBtn}`}
              disabled={becomeSellerState?.isLoading}
            >
              <div className={styles.icon}>
                <IoStorefrontOutline size={20} />
              </div>
              <span>{becomeSellerState?.isLoading ? 'Обработка...' : 'Стать продавцом'}</span>
              <IoChevronForward className={styles.chev} size={18} />
            </button>
          </>
        )}

        <Link href="/settings" className={styles.item} prefetch={true}>
          <div className={styles.icon}>
            <IoSettingsOutline size={20} />
          </div>
          <span>Настройки</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>

        <Link href="/support" className={styles.item} prefetch={true}>
          <div className={styles.icon}>
            <IoHelpCircleOutline size={20} />
          </div>
          <span>Поддержка</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>
      </nav>

      {/* Удаляю кнопку выхода */}
      <button className={styles.logout} onClick={logoutFn}>
        Выйти
      </button>

      {/* Убираем input для загрузки фото - редактирование происходит в EditProfile */}

      {/* лайтбокс */}
      {lightboxOpen && (
        <div
          className={styles.lightbox}
          role="button"
          aria-label="Закрыть просмотр фото"
          onClick={() => setLightboxOpen(false)}
          onKeyDown={e => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
              setLightboxOpen(false);
            }
          }}
          tabIndex={0}
        >
          <Image
            className={styles.lightboxImg}
            src={link || ''}
            alt="Фото профиля"
            width={400}
            height={400}
            onClick={e => e.stopPropagation()}
            tabIndex={0}
          />
          <button
            className={styles.lightboxClose}
            type="button"
            aria-label="Закрыть"
            onClick={() => setLightboxOpen(false)}
          >
            <IoClose size={22} />
          </button>
        </div>
      )}

      {/* Модал для становления продавцом */}
      <BecomeSellerModal
        isOpen={becomeSellerModalOpen}
        onClose={() => setBecomeSellerModalOpen(false)}
        userPhone={user?.phone || authUser?.phone}
      />
    </section>
  );
}
