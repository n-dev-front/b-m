'use client';
import { useState } from 'react';

import Link from 'next/link';
import { HiQrCode } from 'react-icons/hi2';
import {
  IoHeartOutline,
  IoHomeOutline,
  IoPersonOutline,
  IoDocumentTextOutline,
} from 'react-icons/io5';

import styles from './Footer.module.scss';

const Footer = () => {
  const [showQR, setShowQR] = useState(false);

  const toggleQR = () => {
    setShowQR(!showQR);
  };

  return (
    <>
      {/* Оверлей для закрытия модалок */}
      {showQR && (
        <div
          className={styles.overlay}
          onClick={() => setShowQR(false)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              setShowQR(false);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Закрыть QR код"
        />
      )}

      {/* Модалка с QR кодом */}
      {showQR && (
        <div className={styles.qrModal}>
          <div className={styles.modalHeader}>
            <h3>QR код сайта</h3>
            <button onClick={() => setShowQR(false)}>✕</button>
          </div>
          <div className={styles.qrContent}>
            <div className={styles.qrPlaceholder}>
              <HiQrCode size={120} />
              <p>Отсканируйте для быстрого доступа</p>
            </div>
          </div>
        </div>
      )}

      <footer className={styles.footer}>
        <div className={styles.container}>
          <nav className={styles.navigation}>
            <Link href="/" className={styles.navItem}>
              <IoHomeOutline size={20} />
              <span>Главная</span>
            </Link>

            <Link href="/applications" className={styles.navItem}>
              <IoDocumentTextOutline size={20} />
              <span>Заявки</span>
            </Link>

            <button
              className={`${styles.qrButton} ${showQR ? styles.active : ''}`}
              onClick={toggleQR}
            >
              <HiQrCode size={24} />
            </button>

            <Link href="/favorites" className={styles.navItem}>
              <IoHeartOutline size={20} />
              <span>Избранное</span>
            </Link>

            <Link href="/profile" className={styles.navItem}>
              <IoPersonOutline size={20} />
              <span>Профиль</span>
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
};

export default Footer;
