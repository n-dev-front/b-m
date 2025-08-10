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
            <IoHomeOutline size={22} />
            <span>Главная</span>
          </Link>

          <Link href="/categories" className={styles.navItem}>
            <FaMap size={22} />
            <span>Категории</span>
          </Link>

          <Link href="/favorites" className={styles.navItem}>
            <IoHeartOutline size={22} />
            <span>Избранное</span>
          </Link>

          <Link href="/applications" className={styles.navItem}>
            <MdAssignment size={22} />
            <span>Заявки</span>
          </Link>

          <Link href="/profile" className={styles.navItem}>
            <IoPersonOutline size={22} />
            <span>Профиль</span>
          </Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
