'use client';

import PropTypes from 'prop-types';
import { forwardRef } from 'react';

import styles from './Input.module.scss';

const Input = forwardRef(({ size = 'normal', className = '', ...rest }, ref) => {
  const sizeClass = size === 'sm' ? styles.sm : size === 'large' ? styles.large : '';

  return (
    <div className={styles.wrapper}>
      <input ref={ref} className={`${styles.field} ${sizeClass} ${className}`} {...rest} />
    </div>
  );
});

Input.displayName = 'Input';

Input.propTypes = {
  size: PropTypes.oneOf(['sm', 'normal', 'large']),
  className: PropTypes.string,
};

export default Input;
