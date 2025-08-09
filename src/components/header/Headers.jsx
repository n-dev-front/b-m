'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { FaBars, FaTimes, FaSearch } from 'react-icons/fa';
import { IoPersonOutline } from 'react-icons/io5';
import { MdAssignment } from 'react-icons/md';
import { useSelector } from 'react-redux';

import { IconLink } from '@/components/ui';

import Sidebar from '../sidebar/SideBar';

import styles from './Header.module.scss';

const Header = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const headerRef = useRef(null);

  const { isAuth, user } = useSelector(state => state.auth);

  // Единый эффект: синхронизируем высоту хедера и управляем закрытием сайдбара
  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        const h = headerRef.current.offsetHeight;
        document.documentElement.style.setProperty('--header-h', `${h}px`);
      }
    };

    const onResize = () => {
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

    // первичный запуск
    updateHeaderHeight();

    // слушатели
    window.addEventListener('resize', onResize);
    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    // cleanup
    return () => {
      window.removeEventListener('resize', onResize);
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
              <Link href="/" className={styles.logo}>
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

            {/* Профиль и заявки */}
            <div className={styles.right}>
              <IconLink
                href={isAuth ? '/profile' : '/login'}
                icon={<IoPersonOutline size={20} />}
                label={isAuth ? user?.name || 'Профиль' : 'Войти'}
                className={styles.iconLink}
              />

              <span className={styles.desktopOnly}>
                <IconLink
                  href="/applications"
                  icon={<MdAssignment size={20} />}
                  label="Заявки"
                  className={styles.iconLink}
                />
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
