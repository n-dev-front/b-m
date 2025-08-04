'use client';

import React from 'react';
import { useFormContext } from 'react-hook-form';

import styles from './Input.module.scss';

export default function RHFInput({ name, ...props }) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <div className={styles.wrapper}>
      <input {...register(name)} {...props} className={styles.input} />
      {errors[name] && <span className={styles.error}>{errors[name]?.message}</span>}
    </div>
  );
}
