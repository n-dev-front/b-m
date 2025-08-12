'use client';

import { useEffect, useRef, useState } from 'react';

import { categories } from '@/utils/fakeData';
import Link from 'next/link';

import styles from './SideBar.module.scss';

const Sidebar = ({ isOpen, onClose }) => {
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  // helpers
  const lockBody = () => {
    const sb = window.innerWidth - document.documentElement.clientWidth; // ширина скроллбара
    document.body.style.overflow = 'hidden';
    if (sb > 0) document.body.style.paddingRight = `${sb}px`;
  };
  const unlockBody = () => {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  };

  // один useEffect управляет и resize, и open/close, и cleanup
  const timerRef = useRef(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const applyState = () => {
      const isDesktop = window.innerWidth > 1023;

      // если мобильный — гарантированно закрываем и ничего не рендерим
      if (!isDesktop) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        setVisible(false);
        setShouldRender(false);
        unlockBody();
        return;
      }

      // десктоп
      if (isOpen) {
        if (!shouldRender) setShouldRender(true);
        requestAnimationFrame(() => setVisible(true));
        lockBody();
      } else {
        if (shouldRender) {
          setVisible(false);
          unlockBody();
          if (timerRef.current) clearTimeout(timerRef.current);
          timerRef.current = setTimeout(() => {
            setShouldRender(false);
            timerRef.current = null;
          }, 250); // синхронизировано с transition в .sidebarBox
        }
      }
    };

    // первичный прогон и слушатели
    applyState();
    const onResize = () => applyState();
    const onKeyDown = e => {
      if (e.key === 'Escape' && isOpen) onClose();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) clearTimeout(timerRef.current);
      unlockBody(); // на всякий — вернуть состояние body
    };
    // зависим только от isOpen; ширину читаем из window внутри
  }, [isOpen, onClose, shouldRender]);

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
