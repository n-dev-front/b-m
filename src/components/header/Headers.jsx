'use client';

import { useState, useEffect, useRef } from 'react';

import Link from 'next/link';
import { FaBars, FaTimes, FaSearch } from 'react-icons/fa';
import { IoPersonOutline, IoHeartOutline } from 'react-icons/io5';
import { MdAssignment } from 'react-icons/md';
import { useSelector } from 'react-redux';

import Sidebar from '../sidebar/SideBar';

import styles from './Header.module.scss';

const Header = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [favoritesCount, setFavoritesCount] = useState(0);
  const headerRef = useRef(null);

  const { isAuth, user } = useSelector(state => state.auth);

  // Единый useEffect для всех операций
  useEffect(() => {
    // Подсчет избранных товаров
    const updateFavoritesCount = () => {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      setFavoritesCount(favorites.length);
    };

    // Синхронизация высоты хедера
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        const h = headerRef.current.offsetHeight;
        document.documentElement.style.setProperty('--header-h', `${h}px`);
      }
    };

    // Обработчики событий
    const handleFavoritesUpdate = () => updateFavoritesCount();
    const handleResize = () => {
      updateHeaderHeight();
      if (window.innerWidth <= 1023) setSidebarOpen(false);
    };
    const handleClickOutside = e => {
      if (
        sidebarOpen &&
        !e.target.closest(`.${styles.burger}`) &&
        !e.target.closest('[data-sidebar]')
      ) {
        setSidebarOpen(false);
      }
    };
    const handleEscape = e => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };

    // Инициализация
    updateFavoritesCount();
    updateHeaderHeight();

    // Слушатели событий
    window.addEventListener('favoritesUpdated', handleFavoritesUpdate);
    window.addEventListener('storage', handleFavoritesUpdate);
    window.addEventListener('resize', handleResize);

    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    // Cleanup
    return () => {
      window.removeEventListener('favoritesUpdated', handleFavoritesUpdate);
      window.removeEventListener('storage', handleFavoritesUpdate);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [sidebarOpen]);

  return (
    <>
      <header ref={headerRef} className={styles.header}>
        <div className={styles.container}>
          <div className={styles.topRow}>
            {/* Логотип и бургер */}
            <div className={styles.left}>
              <Link href="/" className={styles.logo} prefetch={true}>
                Bazar Map
              </Link>

              <button
                className={styles.burger}
                onClick={() => setSidebarOpen(prev => !prev)}
                aria-label="Меню"
              >
                {sidebarOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>

            {/* Поиск */}
            <div className={styles.center}>
              <div className={styles.searchContainer}>
                <input
                  type="text"
                  placeholder="Найти на Bazar Map"
                  value={searchValue}
                  onChange={e => setSearchValue(e.target.value)}
                  className={styles.searchInput}
                />
                <button className={styles.searchButton}>
                  <FaSearch />
                </button>
              </div>
            </div>

            {/* Профиль, избранное и заявки */}
            <div className={styles.right}>
              <Link href="/favorites" className={styles.iconLink} prefetch={true}>
                <div className={styles.favoritesWrapper}>
                  <IoHeartOutline size={20} />
                  <span
                    className={`${styles.favoritesBadge} ${favoritesCount === 0 ? styles.hidden : ''}`}
                  >
                    {favoritesCount}
                  </span>
                </div>
                <span className={styles.desktopOnly}>Избранное</span>
              </Link>

              <Link
                href={isAuth ? '/profile' : '/login'}
                className={styles.iconLink}
                prefetch={true}
              >
                <IoPersonOutline size={20} />
                <span className={styles.desktopOnly}>
                  {isAuth ? user?.name || 'Профиль' : 'Войти'}
                </span>
              </Link>

              <span className={styles.desktopOnly}>
                <Link href="/applications" className={styles.iconLink} prefetch={true}>
                  <MdAssignment size={20} />
                  <span>Заявки</span>
                </Link>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Сайдбар */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </>
  );
};

export default Header;
