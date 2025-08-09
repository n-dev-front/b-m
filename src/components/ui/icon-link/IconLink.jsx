'use client';

import Link from 'next/link';

import styles from './IconLink.module.scss';

export default function IconLink({ href, icon, label, className = '', ...props }) {
  const classes = [styles.iconLink, className].filter(Boolean).join(' ');
  return (
    <Link href={href} className={classes} {...props}>
      <span className={styles.icon}>{icon}</span>
      {label ? <span className={styles.label}>{label}</span> : null}
    </Link>
  );
}
