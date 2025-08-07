'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { categories } from '@/utils/fakeData';

import styles from './SideBar.module.scss';

const Sidebar = ({ isOpen, onClose }) => {
  const [isDesktop, setIsDesktop] = useState(true);
  const [visible, setVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth > 1023);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    if (window.innerWidth > 1023) {
      if (isOpen) {
        setShouldRender(true);
        setTimeout(() => setVisible(true), 10);
      } else {
        setVisible(false);
        const timer = setTimeout(() => setShouldRender(false), 250);
        return () => clearTimeout(timer);
      }
    } else {
      setShouldRender(false);
      setVisible(false);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  if (!shouldRender || !isDesktop) return null;

  return (
    <>
      <div
        className={styles.overlay}
        onClick={onClose}
        onKeyDown={e => e.key === 'Escape' && onClose()}
        role="button"
        tabIndex={0}
      />
      <div className={`${styles.sidebarBox} ${visible ? styles.sidebarBoxVisible : ''}`}>
        <nav className={styles.navigation}>
          {categories.map((item, index) => (
            <Link
              key={index}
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
