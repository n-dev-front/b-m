'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

import CategoryIcon from '@/components/ui/CategoryIcon/CategoryIcon';
import { useCategoryContext } from '@/contexts/CategoryContext';
import { useCategories } from '@/hooks/useCategories';
import Link from 'next/link';

import styles from './SideBar.module.scss';

const Sidebar = ({ isOpen, onClose, onCategorySelect }) => {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Все');

  // Получаем корневые категории
  const { rootCategories, rootCategoriesLoading, fetchRootCategories } = useCategories();

  // helpers
  const lockBody = useCallback(() => {
    const sb = window.innerWidth - document.documentElement.clientWidth; // ширина скроллбара
    document.body.style.overflow = 'hidden';
    if (sb > 0) document.body.style.paddingRight = `${sb}px`;
  }, []);

  const unlockBody = useCallback(() => {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }, []);

  // Оптимизированный useEffect без setTimeout
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isDesktop = window.innerWidth > 1023;

    // если мобильный — гарантированно закрываем и ничего не рендерим
    if (!isDesktop) {
      setVisible(false);
      setShouldRender(false);
      unlockBody();
      return;
    }

    // десктоп
    if (isOpen) {
      if (!shouldRender) setShouldRender(true);
      // Используем requestAnimationFrame для плавной анимации
      requestAnimationFrame(() => setVisible(true));
      lockBody();
    } else {
      if (shouldRender) {
        setVisible(false);
        unlockBody();
        // Убираем setTimeout, используем CSS transition
        const handleTransitionEnd = () => {
          if (!isOpen) {
            setShouldRender(false);
          }
        };

        const sidebarElement = document.querySelector(`.${styles.sidebarBox}`);
        if (sidebarElement) {
          sidebarElement.addEventListener('transitionend', handleTransitionEnd, { once: true });
          return () => sidebarElement.removeEventListener('transitionend', handleTransitionEnd);
        } else {
          // Fallback если элемент не найден
          setShouldRender(false);
        }
      }
    }
  }, [isOpen, shouldRender, lockBody, unlockBody]);

  // Загрузка категорий при открытии сайдбара
  useEffect(() => {
    if (isOpen && rootCategories.length === 0 && !rootCategoriesLoading) {
      fetchRootCategories();
    }
  }, [isOpen, rootCategories.length, rootCategoriesLoading, fetchRootCategories]);

  // Отслеживаем изменения URL для определения выбранной категории
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const categoryFromUrl = urlParams.get('category');
      if (categoryFromUrl) {
        setSelectedCategory(decodeURIComponent(categoryFromUrl));
      } else {
        setSelectedCategory('Все');
      }
    }
  }, [isOpen]);

  // Отдельный useEffect для обработчиков событий
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 1023 && isOpen) {
        onClose();
      }
    };

    const onKeyDown = e => {
      if (e.key === 'Escape' && isOpen) onClose();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      unlockBody(); // на всякий — вернуть состояние body
    };
  }, [isOpen, onClose, unlockBody]);

  if (!shouldRender) return null;

  return (
    <>
      <div
        className={`${styles.overlay} ${visible ? styles.overlayVisible : ''}`}
        onClick={onClose}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClose();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Закрыть каталог"
      />
      <div className={`${styles.sidebarBox} ${visible ? styles.sidebarBoxVisible : ''}`}>
        <nav className={styles.navigation}>
          {rootCategoriesLoading ? (
            <div className={styles.loading}>
              <span>Загрузка категорий...</span>
            </div>
          ) : (
            <>
              {/* Кнопка "Все" */}
              <Link
                href="/"
                className={`${styles.categoryItem} ${selectedCategory === 'Все' ? styles.categoryItemActive : ''}`}
                onClick={e => {
                  e.preventDefault();
                  if (onCategorySelect) {
                    onCategorySelect('Все');
                  }
                  onClose();
                }}
                prefetch={true}
              >
                <div className={styles.iconWrapper}>
                  <span style={{ fontSize: '20px' }}>🏠</span>
                </div>
                <span>Все</span>
              </Link>

              {/* Список категорий */}
              {rootCategories.map(category => (
                <Link
                  key={category.id}
                  href={`/category/${category.id}`}
                  className={`${styles.categoryItem} ${selectedCategory === category.name ? styles.categoryItemActive : ''}`}
                  onClick={e => {
                    e.preventDefault();
                    if (onCategorySelect) {
                      onCategorySelect(category.name);
                    }
                    onClose();
                  }}
                  prefetch={true}
                >
                  <div className={styles.iconWrapper}>
                    <CategoryIcon categoryName={category.name} size={20} />
                  </div>
                  <span>{category.name}</span>
                </Link>
              ))}
            </>
          )}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
