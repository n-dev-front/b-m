'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

import { categories } from '@/utils/fakeData';
import Link from 'next/link';

import styles from './SideBar.module.scss';

const Sidebar = ({ isOpen, onClose }) => {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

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
          {categories.map((item, i) => (
            <Link
              key={i}
              href={`/category/${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              className={styles.categoryItem}
              onClick={e => {
                e.preventDefault();
                onClose();
              }}
              prefetch={true}
            >
              {item.icon && (
                <div className={styles.iconWrapper}>
                  <item.icon size={20} />
                </div>
              )}
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
