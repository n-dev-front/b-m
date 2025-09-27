'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

import { useCategoryContext } from '@/contexts/CategoryContext';
import { useProducts } from '@/hooks/useProduct/useProducts';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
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
  const [lastSearchQuery, setLastSearchQuery] = useState('');
  const headerRef = useRef(null);

  const { isAuth, user } = useSelector(state => state.auth);
  const { onCategorySelect } = useCategoryContext();
  const { searchProducts, clearSearchResults } = useProducts();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Оптимизируем функции с useCallback
  const updateFavoritesCount = useCallback(() => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    setFavoritesCount(favorites.length);
  }, []);

  const updateHeaderHeight = useCallback(() => {
    if (headerRef.current) {
      const h = headerRef.current.offsetHeight;
      document.documentElement.style.setProperty('--header-h', `${h}px`);
    }
  }, []);

  const handleResize = useCallback(() => {
    updateHeaderHeight();
    if (window.innerWidth <= 1023) setSidebarOpen(false);
  }, [updateHeaderHeight]);

  const handleClickOutside = useCallback(
    e => {
      if (
        sidebarOpen &&
        !e.target.closest(`.${styles.burger}`) &&
        !e.target.closest('[data-sidebar]')
      ) {
        setSidebarOpen(false);
      }
    },
    [sidebarOpen],
  );

  const handleEscape = useCallback(e => {
    if (e.key === 'Escape') setSidebarOpen(false);
  }, []);

  // Обработчик поиска - быстрый как в Google
  const handleSearch = useCallback(
    e => {
      e.preventDefault();
      const trimmedValue = searchValue.trim();
      if (trimmedValue.length >= 2) {
        // Выполняем поиск если есть минимум 2 символа
        searchProducts({ query: trimmedValue, page: 1, limit: 20 });
        router.push(`/?search=${encodeURIComponent(trimmedValue)}`);
      } else if (trimmedValue.length === 0) {
        // Если поле пустое, очищаем поиск
        try {
          clearSearchResults();
          router.push('/');
        } catch (error) {
          console.warn('Ошибка при очистке поиска:', error);
          router.push('/');
        }
      }
      // Если 1 символ - ничего не делаем
    },
    [searchValue, searchProducts, router, clearSearchResults],
  );

  // Debounced-поиск как у Google: быстрый ввод, минимум запросов
  const debounceRef = useRef(null);
  const handleSearchChange = useCallback(
    e => {
      const value = e.target.value;
      setSearchValue(value);

      // Чистим предыдущий таймер
      if (debounceRef.current) clearTimeout(debounceRef.current);

      const run = () => {
        const trimmed = value.trim();

        if (trimmed.length >= 2) {
          if (trimmed !== lastSearchQuery) {
            setLastSearchQuery(trimmed);
            // Обновляем URL без засорения истории
            try {
              router.replace(`/?search=${encodeURIComponent(trimmed)}`);
            } catch {
              router.push(`/?search=${encodeURIComponent(trimmed)}`);
            }
            // Стартуем поиск
            searchProducts({ query: trimmed, page: 1, limit: 20 });
          }
        } else if (trimmed.length === 0) {
          setLastSearchQuery('');
          try {
            clearSearchResults();
            router.replace('/');
          } catch (error) {
            console.warn('Ошибка при очистке поиска:', error);
            router.push('/');
          }
        }
      };

      // 200–250 мс — комфортно и почти мгновенно
      debounceRef.current = setTimeout(run, 220);
    },
    [searchProducts, clearSearchResults, router, lastSearchQuery],
  );

  // Синхронизация поля поиска с URL параметрами
  useEffect(() => {
    const searchFromUrl = searchParams.get('search');
    if (searchFromUrl) {
      setSearchValue(searchFromUrl);
      setLastSearchQuery(searchFromUrl);
    } else {
      setSearchValue('');
      setLastSearchQuery('');
    }
  }, [searchParams]);

  // Единый useEffect для всех операций
  useEffect(() => {
    // Инициализация
    updateFavoritesCount();
    updateHeaderHeight();

    // Слушатели событий
    window.addEventListener('favoritesUpdated', updateFavoritesCount);
    window.addEventListener('storage', updateFavoritesCount);
    window.addEventListener('resize', handleResize);

    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    // Cleanup
    return () => {
      window.removeEventListener('favoritesUpdated', updateFavoritesCount);
      window.removeEventListener('storage', updateFavoritesCount);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [
    sidebarOpen,
    updateFavoritesCount,
    updateHeaderHeight,
    handleResize,
    handleClickOutside,
    handleEscape,
  ]);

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
              <form className={styles.searchContainer} onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Найти на Bazar Map"
                  value={searchValue}
                  onChange={handleSearchChange}
                  className={styles.searchInput}
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();

                      // Сначала очищаем поле и состояние
                      setSearchValue('');
                      setLastSearchQuery('');

                      // Затем очищаем результаты поиска и переходим на главную
                      try {
                        clearSearchResults();
                        router.push('/');
                      } catch (error) {
                        console.warn('Ошибка при очистке поиска:', error);
                        // В любом случае переходим на главную
                        router.push('/');
                      }
                    }}
                    className={styles.clearButton}
                    aria-label="Очистить поиск"
                  >
                    ✕
                  </button>
                )}
                <button type="submit" className={styles.searchButton}>
                  <FaSearch />
                </button>
              </form>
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
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onCategorySelect={onCategorySelect}
      />
    </>
  );
};

export default Header;
