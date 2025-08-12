'use client';

import { useRef, useState, useEffect } from 'react';

import { PersistLoader } from '@/components/ui/spinner/PersistLoader';
import { MOCK_BUYER } from '@/utils/buyer.mock';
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
} from 'react-icons/io5';
import { MdEdit } from 'react-icons/md';

import styles from './Profile.module.scss';

export default function Profile() {
  const router = useRouter();
  const user = MOCK_BUYER;

  // ✅ Добавляем состояние загрузки для профиля
  const [isProfileLoading, setIsProfileLoading] = useState(true);

  const initials =
    (user.name || 'U')
      .split(' ')
      .map(w => w[0]?.toUpperCase())
      .slice(0, 2)
      .join('') || 'U';

  const [avatarSrc, setAvatarSrc] = useState(user.photo || '');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  // ✅ Имитируем загрузку данных профиля
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsProfileLoading(false);
    }, 800); // Показываем лоадер 800ms при загрузке профиля

    return () => clearTimeout(timer);
  }, []);

  const openGalleryPicker = () => fileInputRef.current?.click();

  const onPickNewPhoto = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Выберите изображение');
      return;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setAvatarSrc(url);
    toast.success('Фото обновлено (локально)');
  };

  const handleLogout = () => {
    toast.success('Вышли из аккаунта (макет)');
    router.push('/login');
  };

  // ✅ Показываем PersistLoader при загрузке профиля
  if (isProfileLoading) {
    return <PersistLoader />;
  }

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
            {avatarSrc ? (
              <Image
                className={styles.avatar}
                src={avatarSrc}
                alt={user.name || 'Профиль'}
                width={80}
                height={80}
                priority
              />
            ) : (
              <div className={styles.avatarFallback}>{initials}</div>
            )}

            <button
              type="button"
              className={styles.editBadge}
              title="Сменить фото"
              onClick={e => {
                e.stopPropagation(); // не открывать лайтбокс
                openGalleryPicker();
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  openGalleryPicker();
                }
              }}
            >
              <MdEdit size={16} />
            </button>
          </div>

          <div className={styles.meta}>
            <div className={styles.name}>{user.name}</div>
            <div className={styles.sub}>
              <IoCallOutline size={16} />
              <span>{user.phone}</span>
            </div>
          </div>

          <Link href="/settings" className={styles.editBtn}>
            Редактировать
          </Link>
        </div>
      </div>

      {/* разделы */}
      <nav className={styles.list}>
        <Link href="/orders" className={styles.item}>
          <div className={styles.icon}>
            <IoBagHandleOutline size={20} />
          </div>
          <span>Мои заказы</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>

        <Link href="/favorites" className={styles.item}>
          <div className={styles.icon}>
            <IoHeartOutline size={20} />
          </div>
          <span>Избранное</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>

        <Link href="/settings" className={styles.item}>
          <div className={styles.icon}>
            <IoSettingsOutline size={20} />
          </div>
          <span>Настройки</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>

        <Link href="/help" className={styles.item}>
          <div className={styles.icon}>
            <IoHelpCircleOutline size={20} />
          </div>
          <span>Поддержка</span>
          <IoChevronForward className={styles.chev} size={18} />
        </Link>
      </nav>

      <button className={styles.logout} onClick={handleLogout}>
        Выйти
      </button>

      {/* скрытый инпут для выбора фото */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={onPickNewPhoto}
      />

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
            src={avatarSrc || ''}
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
    </section>
  );
}
