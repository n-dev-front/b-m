'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

import CategoryIcon from '@/components/ui/CategoryIcon/CategoryIcon';
import { useCategories } from '@/hooks/useCategories/useCategories';
import Link from 'next/link';

import styles from './SideBar.module.scss';

const Sidebar = ({ isOpen, onClose, onCategorySelect }) => {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [hoveredCategoryId, setHoveredCategoryId] = useState(null);
  const [hoveredCategoryTop, setHoveredCategoryTop] = useState(0);
  const [hideTimeout, setHideTimeout] = useState(null);

  // Получаем категории
  const { rootCategories, fetchChildCategories, childCategories, childrenObjectsById } =
    useCategories();

  // Функции для управления задержкой скрытия подкатегорий
  const clearHideTimeout = useCallback(() => {
    if (hideTimeout) {
      clearTimeout(hideTimeout);
      setHideTimeout(null);
    }
  }, [hideTimeout]);

  const scheduleHide = useCallback(() => {
    clearHideTimeout();
    const timeout = setTimeout(() => {
      setHoveredCategoryId(null);
      setHideTimeout(null);
    }, 300); // 300ms задержка как на Wildberries
    setHideTimeout(timeout);
  }, [clearHideTimeout]);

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

  // Отдельный useEffect для обработчиков событий
  useEffect(() => {
    if (!onClose) return; // Проверяем, что onClose существует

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
      clearHideTimeout(); // Очищаем таймер при размонтировании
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
          <div className={styles.sidebarContent}>
            {/* Кнопка "Главная страница" */}
            <div className={styles.categoryItem}>
              <button
                className={styles.categoryButton}
                onClick={() => {
                  if (onCategorySelect) onCategorySelect('Все');
                  onClose();
                }}
              >
                <div className={styles.categoryIconWrapper}>
                  <CategoryIcon categoryName="Главная страница" size={20} />
                </div>
                <span>Главная страница</span>
                <span className={styles.arrow}>›</span>
              </button>
            </div>

            {/* Категории с подкатегориями при наведении */}
            {rootCategories.map(category => (
              <div
                key={category.id}
                className={styles.categoryItem}
                onMouseEnter={e => {
                  clearHideTimeout(); // Отменяем скрытие
                  setHoveredCategoryId(category.id);
                  // Используем getBoundingClientRect для точного позиционирования
                  const rect = e.currentTarget.getBoundingClientRect();
                  const headerHeight = 76; // Высота header
                  const sidebarTop = headerHeight; // Верхняя граница сайдбара
                  const categoryTop = rect.top - sidebarTop;
                  setHoveredCategoryTop(categoryTop);
                  fetchChildCategories(category.id);
                }}
                onMouseLeave={() => {
                  scheduleHide(); // Планируем скрытие с задержкой
                }}
              >
                <button
                  className={styles.categoryButton}
                  onClick={() => {
                    if (onCategorySelect) onCategorySelect(category.name);
                    onClose();
                  }}
                >
                  <div className={styles.categoryIconWrapper}>
                    <CategoryIcon categoryName={category.name} size={20} />
                  </div>
                  <span>{category.name}</span>
                  <span className={styles.arrow}>›</span>
                </button>

                {/* Подкатегории при наведении */}
                {hoveredCategoryId === category.id && (
                  <div
                    className={styles.subcategories}
                    style={{ '--category-top': `${hoveredCategoryTop}px` }}
                    onMouseEnter={() => clearHideTimeout()} // Отменяем скрытие при наведении на подкатегории
                    onMouseLeave={() => scheduleHide()} // Планируем скрытие при убирании мыши
                  >
                    {childrenObjectsById[category.id] &&
                    childrenObjectsById[category.id].length > 0 ? (
                      childrenObjectsById[category.id].map((subcategory, index) => (
                        <button
                          key={subcategory.id || `subcategory-${category.id}-${index}`}
                          className={styles.subcategoryButton}
                          onClick={() => {
                            if (onCategorySelect)
                              onCategorySelect(subcategory.name, subcategory.id);
                            onClose();
                          }}
                        >
                          <span>{subcategory.name}</span>
                        </button>
                      ))
                    ) : (
                      <div style={{ padding: '10px 16px', color: '#666', fontSize: '13px' }}>
                        Загрузка подкатегорий...
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
