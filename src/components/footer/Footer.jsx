'use client';
import Link from 'next/link';
import { FaMap } from 'react-icons/fa';
import { IoHeartOutline, IoHomeOutline, IoPersonOutline } from 'react-icons/io5';
import { MdAssignment } from 'react-icons/md';

import styles from './Footer.module.scss';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <nav className={styles.navigation}>
          <Link href="/" className={styles.navItem}>
            <IoHomeOutline size={24} />
            <span>Главная</span>
          </Link>

          <Link href="/categories" className={styles.navItem}>
            <FaMap size={24} />
            <span>Категории</span>
          </Link>

          <Link href="/favorites" className={styles.navItem}>
            <IoHeartOutline size={24} />
            <span>Избранное</span>
          </Link>

          <Link href="/applications" className={styles.navItem}>
            <MdAssignment size={24} />
            <span>Заявки</span>
          </Link>

          <Link href="/profile" className={styles.navItem}>
            <IoPersonOutline size={24} />
            <span>Профиль</span>
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
