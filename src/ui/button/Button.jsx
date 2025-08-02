'use client';

import styles from './Button.module.scss';

export default function Button({
  children,
  size = 'normal',
  as = 'button',
  className = '',
  ...rest
}) {
  const Component = as;
  const sizeClass = styles[size] || styles.normal;

  return (
    <Component className={`${styles.root} ${sizeClass} ${className}`} {...rest}>
      {children}
    </Component>
  );
}
