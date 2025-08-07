'use client';

import styles from './Button.module.scss';

export default function Button({
  children,
  className = '',
  variant = 'primary', // primary, secondary, danger, success
  size = 'medium', // small, medium, large
  ...props
}) {
  const buttonClasses = [styles.button, styles[variant], styles[size], className]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={buttonClasses} {...props}>
      {children}
    </button>
  );
}
