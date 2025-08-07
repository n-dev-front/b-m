'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FaBars, FaSearch, FaTimes } from 'react-icons/fa';
import { IoPersonOutline } from 'react-icons/io5';
import { MdAssignment } from 'react-icons/md';
import { useSelector } from 'react-redux';

import Sidebar from '../sidebar/SideBar';

import styles from './Header.module.scss';

const Header = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const { isAuth, user } = useSelector(state => state.auth);

  // Отладочная информация
  useEffect(() => {
    console.log('Header Debug:', { isAuth, user });
  }, [isAuth, user]);

  // Объединенный useEffect для обработки resize и кликов вне sidebar
  useEffect(() => {
    // Обработчик изменения размера окна
    const handleResize = () => {
      if (window.innerWidth <= 1023 && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    // Обработчик клика вне sidebar
    const handleClickOutside = event => {
      if (
        sidebarOpen &&
        !event.target.closest(`.${styles.burger}`) &&
        !event.target.closest('[data-sidebar]')
      ) {
        setSidebarOpen(false);
      }
    };

    // Обработчик клавиши Escape
    const handleEscape = e => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    // Добавляем слушатели событий
    window.addEventListener('resize', handleResize);

    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    // Очистка слушателей событий
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [sidebarOpen]);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <div className={styles.topRow}>
            <div className={styles.left}>
              <Link href="/" className={styles.logo}>
                Bazar Map
              </Link>
              <button
                className={styles.burger}
                onClick={() => setSidebarOpen(prev => !prev)}
                aria-label="Бургер"
              >
                {sidebarOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>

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

            <div className={styles.right}>
              {isAuth ? (
                <Link href="/profile" className={styles.iconLink}>
                  <IoPersonOutline size={20} />
                  <span>{user?.name || 'Профиль'}</span>
                </Link>
              ) : (
                <Link href="/login" className={styles.iconLink}>
                  <IoPersonOutline size={20} />
                  <span>Войти</span>
                </Link>
              )}
              <span className={styles.desktopOnly}>
                <Link href="/applications" className={styles.iconLink}>
                  <MdAssignment size={20} />
                  <span>Заявки</span>
                </Link>
              </span>
            </div>
          </div>
        </div>
      </header>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </>
  );
};

export default Header;
