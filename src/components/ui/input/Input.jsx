'use client';

import PropTypes from 'prop-types';
import { forwardRef } from 'react';

import styles from './Input.module.scss';

const Input = forwardRef(({ size = 'normal', className = '', ...rest }, ref) => {
  const sizeClass = styles[size] || styles.normal;

  return <input ref={ref} className={`${styles.root} ${sizeClass} ${className}`} {...rest} />;
});

Input.displayName = 'Input';

Input.propTypes = {
  size: PropTypes.oneOf(['sm', 'normal', 'large']),
  className: PropTypes.string,
};

export default Input;
