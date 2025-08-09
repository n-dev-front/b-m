'use client';
import Link from 'next/link';
import { FaMap } from 'react-icons/fa';
import { IoHeartOutline, IoHomeOutline, IoPersonOutline } from 'react-icons/io5';
import { MdAssignment } from 'react-icons/md';

import { IconLink } from '@/components/ui';

import styles from './Footer.module.scss';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <nav className={styles.navigation}>
          <IconLink
            href="/"
            icon={<IoHomeOutline size={22} />}
            label="Главная"
            className={styles.navItem}
          />

          <IconLink
            href="/categories"
            icon={<FaMap size={22} />}
            label="Категории"
            className={styles.navItem}
          />

          <IconLink
            href="/favorites"
            icon={<IoHeartOutline size={22} />}
            label="Избранное"
            className={styles.navItem}
          />

          <IconLink
            href="/applications"
            icon={<MdAssignment size={22} />}
            label="Заявки"
            className={styles.navItem}
          />

          <IconLink
            href="/profile"
            icon={<IoPersonOutline size={22} />}
            label="Профиль"
            className={styles.navItem}
          />
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
